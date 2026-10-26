'use client';

import { useFormik } from 'formik';
import { useEffect } from 'react';
import { toast } from 'sonner';
import * as Yup from 'yup';

import { FormField } from '@/components/molecules/FormField';
import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { stockAlertsClientApi } from '@/services/stock-alerts.service';

const schema = Yup.object({
  email: Yup.string().email('E-mail inválido.').required('Obrigatório.'),
});

interface StockAlertModalProps {
  open: boolean;
  onClose: () => void;
  productId: string;
  productName: string;
  sizeLabel: string;
  colorName?: string;
}

/**
 * Modal "Avise-me quando voltar".
 *
 * Captura o e-mail do cliente para uma variante esgotada (`productId` +
 * `sizeLabel` + opcional `colorName`). Endpoint público — não exige
 * autenticação, então funciona para visitantes.
 */
export function StockAlertModal({
  open,
  onClose,
  productId,
  productName,
  sizeLabel,
  colorName,
}: StockAlertModalProps) {
  const formik = useFormik({
    initialValues: { email: '' },
    validationSchema: schema,
    onSubmit: async (values) => {
      try {
        await stockAlertsClientApi.create({
          email: values.email,
          productId,
          sizeLabel,
          colorName,
        });
        toast.success('Vamos te avisar assim que essa peça voltar.');
        onClose();
      } catch {
        toast.error('Não foi possível registrar agora. Tente novamente.');
      }
    },
  });

  useEffect(() => {
    if (open) void formik.resetForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Modal open={open} onClose={onClose} title="Avise-me quando voltar">
      <form onSubmit={formik.handleSubmit} className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {productName} — tamanho <strong>{sizeLabel}</strong>
          {colorName ? (
            <>
              {' '}
              · cor <strong>{colorName}</strong>
            </>
          ) : null}
        </p>
        <FormField
          label="Seu e-mail"
          htmlFor="alert-email"
          required
          error={formik.touched.email ? formik.errors.email : undefined}
        >
          <Input
            id="alert-email"
            type="email"
            placeholder="voce@exemplo.com"
            {...formik.getFieldProps('email')}
          />
        </FormField>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={formik.isSubmitting}>
            {formik.isSubmitting ? 'Enviando…' : 'Quero ser avisado(a)'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
