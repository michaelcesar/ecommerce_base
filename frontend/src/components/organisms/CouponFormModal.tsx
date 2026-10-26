'use client';

import { useFormik } from 'formik';
import {
  CalendarDays,
  CircleDollarSign,
  Percent,
  Repeat,
  Ticket,
} from 'lucide-react';
import { useEffect } from 'react';
import * as Yup from 'yup';

import { FormField } from '@/components/molecules/FormField';
import { Modal } from '@/components/molecules/Modal';
import { RichTextEditor } from '@/components/molecules/RichTextEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCreateCoupon, useUpdateCoupon } from '@/hooks/useAdminCoupons';
import { richTextHasContent } from '@/lib/rich-text';
import type { Coupon, CouponInput, CouponType } from '@/types/admin';

const schema = Yup.object({
  code: Yup.string().min(2, 'Mínimo 2 caracteres.').required('Obrigatório.'),
  type: Yup.string().oneOf(['PERCENT', 'FIXED']).required(),
  value: Yup.number().min(0).required(),
  minOrderTotal: Yup.number().min(0).nullable(),
  maxUses: Yup.number().integer().min(1).nullable(),
  expiresAt: Yup.string().nullable(),
  description: Yup.string().nullable(),
  status: Yup.string().oneOf(['ACTIVE', 'ARCHIVED']),
});

interface CouponFormValues {
  code: string;
  description: string;
  type: CouponType;
  value: string;
  minOrderTotal: string;
  maxUses: string;
  expiresAt: string;
  status: 'ACTIVE' | 'ARCHIVED';
}

/**
 * Modal de criação/edição de cupom (CMS).
 *
 * Aceita tipo `PERCENT` (0–100 sobre o subtotal) ou `FIXED` (R$). Campos
 * vazios significam "sem limite": `maxUses` nulo = uso ilimitado; sem data
 * de validade; sem subtotal mínimo.
 */
export function CouponFormModal({
  open,
  onClose,
  coupon,
}: {
  open: boolean;
  onClose: () => void;
  coupon?: Coupon;
}) {
  const create = useCreateCoupon();
  const update = useUpdateCoupon();

  const formik = useFormik<CouponFormValues>({
    initialValues: {
      code: '',
      description: '',
      type: 'PERCENT',
      value: '',
      minOrderTotal: '',
      maxUses: '',
      expiresAt: '',
      status: 'ACTIVE',
    },
    validationSchema: schema,
    onSubmit: (values) => {
      const payload: CouponInput = {
        code: values.code.toUpperCase().trim(),
        description: richTextHasContent(values.description)
          ? values.description
          : undefined,
        type: values.type,
        value: Number(values.value),
        minOrderTotal: values.minOrderTotal
          ? Number(values.minOrderTotal)
          : undefined,
        maxUses: values.maxUses ? Number(values.maxUses) : undefined,
        expiresAt: values.expiresAt
          ? new Date(values.expiresAt).toISOString()
          : null,
        status: values.status,
      };
      const onSuccess = () => onClose();
      if (coupon) {
        update.mutate({ id: coupon.id, data: payload }, { onSuccess });
      } else {
        create.mutate(payload, { onSuccess });
      }
    },
  });

  useEffect(() => {
    if (open) {
      void formik.resetForm({
        values: {
          code: coupon?.code ?? '',
          description: coupon?.description ?? '',
          type: coupon?.type ?? 'PERCENT',
          value: coupon ? String(coupon.value) : '',
          minOrderTotal: coupon?.minOrderTotal
            ? String(coupon.minOrderTotal)
            : '',
          maxUses: coupon?.maxUses ? String(coupon.maxUses) : '',
          expiresAt: coupon?.expiresAt ? coupon.expiresAt.slice(0, 10) : '',
          status: coupon?.status ?? 'ACTIVE',
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, coupon]);

  const submitting = create.isPending || update.isPending;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={coupon ? 'Editar cupom' : 'Novo cupom'}
    >
      <form onSubmit={formik.handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="Código"
            htmlFor="coupon-code"
            required
            error={formik.touched.code ? formik.errors.code : undefined}
          >
            <Input
              id="coupon-code"
              placeholder="BEMVINDO10"
              leftIcon={<Ticket />}
              {...formik.getFieldProps('code')}
            />
          </FormField>
          <FormField label="Status" htmlFor="coupon-status">
            <Select
              value={formik.values.status}
              onValueChange={(v) =>
                void formik.setFieldValue('status', v as 'ACTIVE' | 'ARCHIVED')
              }
            >
              <SelectTrigger id="coupon-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ACTIVE">Ativo</SelectItem>
                <SelectItem value="ARCHIVED">Arquivado</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
        </div>

        <FormField label="Descrição" htmlFor="coupon-desc">
          <RichTextEditor
            value={formik.values.description ?? ''}
            onChange={(html) => void formik.setFieldValue('description', html)}
            placeholder="Como o cupom deve ser apresentado ao cliente…"
          />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Tipo" htmlFor="coupon-type" required>
            <Select
              value={formik.values.type}
              onValueChange={(v) =>
                void formik.setFieldValue('type', v as CouponType)
              }
            >
              <SelectTrigger id="coupon-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PERCENT">Percentual (%)</SelectItem>
                <SelectItem value="FIXED">Valor fixo (R$)</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
          <FormField
            label={
              formik.values.type === 'PERCENT' ? 'Valor (%)' : 'Valor (R$)'
            }
            htmlFor="coupon-value"
            required
            error={formik.touched.value ? formik.errors.value : undefined}
          >
            <Input
              id="coupon-value"
              type="number"
              step="0.01"
              leftIcon={
                formik.values.type === 'PERCENT' ? (
                  <Percent />
                ) : (
                  <CircleDollarSign />
                )
              }
              {...formik.getFieldProps('value')}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="Subtotal mínimo (R$)"
            htmlFor="coupon-min"
            hint="Vazio = sem mínimo."
          >
            <Input
              id="coupon-min"
              type="number"
              step="0.01"
              leftIcon={<CircleDollarSign />}
              {...formik.getFieldProps('minOrderTotal')}
            />
          </FormField>
          <FormField
            label="Limite de usos"
            htmlFor="coupon-max"
            hint="Vazio = ilimitado."
          >
            <Input
              id="coupon-max"
              type="number"
              min={1}
              leftIcon={<Repeat />}
              {...formik.getFieldProps('maxUses')}
            />
          </FormField>
        </div>

        <FormField
          label="Expira em"
          htmlFor="coupon-exp"
          hint="Vazio = sem expiração."
        >
          <Input
            id="coupon-exp"
            type="date"
            leftIcon={<CalendarDays />}
            {...formik.getFieldProps('expiresAt')}
          />
        </FormField>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Salvando…' : 'Salvar'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
