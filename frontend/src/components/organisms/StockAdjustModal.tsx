'use client';

import { useFormik } from 'formik';
import * as Yup from 'yup';

import { FormField } from '@/components/molecules/FormField';
import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAdminProducts } from '@/hooks/useAdminProducts';
import { useAdjustStock } from '@/hooks/useStockMovements';
import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const schema = Yup.object({
  productId: Yup.string().required('Selecione um produto.'),
  sizeLabel: Yup.string().required('Informe o tamanho.'),
  colorName: Yup.string().optional(),
  delta: Yup.number().integer().notOneOf([0], 'Não pode ser zero.').required(),
  reason: Yup.string().min(3, 'Mínimo 3 caracteres.').required(),
});

export interface AdjustTarget {
  productId: string;
  productName: string;
  sizeLabel: string;
  colorName: string | null;
}

/**
 * Modal de ajuste manual de estoque (admin).
 *
 * Quando `target` é fornecido (ajuste de variante específica), produto/tamanho/cor
 * são exibidos como labels somente-leitura e apenas delta + motivo são editáveis.
 * Sem `target`, todos os campos de seleção ficam disponíveis.
 *
 * @param props.target  - Variante pré-selecionada (opcional).
 * @param props.open    - Controla visibilidade do modal.
 * @param props.onClose - Callback ao fechar.
 */
export function StockAdjustModal({
  open,
  onClose,
  target,
}: {
  open: boolean;
  onClose: () => void;
  target?: AdjustTarget | null;
}) {
  const adjust = useAdjustStock();
  const { data: productsPage } = useAdminProducts({ limit: 200 });
  const products = productsPage?.items ?? [];

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      productId: target?.productId ?? '',
      sizeLabel: target?.sizeLabel ?? '',
      colorName: target?.colorName ?? '',
      delta: 0 as number,
      reason: '',
    },
    validationSchema: schema,
    onSubmit: (values, helpers) => {
      adjust.mutate(
        {
          productId: values.productId,
          sizeLabel: values.sizeLabel,
          colorName: values.colorName || undefined,
          delta: Number(values.delta),
          reason: values.reason,
        },
        {
          onSuccess: () => {
            helpers.resetForm();
            onClose();
          },
        },
      );
    },
  });

  const selectedProduct = products.find(
    (p) => p.id === formik.values.productId,
  );
  const sizes = selectedProduct?.sizes ?? [];
  const colors = selectedProduct?.colors ?? [];

  const isFixed = !!target;

  return (
    <Modal open={open} onClose={onClose} title="Ajustar estoque">
      <form onSubmit={formik.handleSubmit} className="space-y-4">
        {isFixed ? (
          <div className="rounded-lg border bg-muted/40 p-3 text-sm">
            <p className="font-medium">{target.productName}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {target.sizeLabel}
              {target.colorName ? ` · ${target.colorName}` : ''}
            </p>
          </div>
        ) : (
          <>
            <FormField
              label="Produto"
              htmlFor="prod"
              required
              error={
                formik.touched.productId ? formik.errors.productId : undefined
              }
            >
              <Select
                value={formik.values.productId}
                onValueChange={(v) => void formik.setFieldValue('productId', v)}
              >
                <SelectTrigger id="prod">
                  <SelectValue placeholder="Selecione…" />
                </SelectTrigger>
                <SelectContent>
                  {products.length === 0 ? (
                    <SelectEmpty message="Nenhum produto cadastrado." />
                  ) : (
                    products.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField
                label="Tamanho"
                htmlFor="size"
                required
                error={
                  formik.touched.sizeLabel ? formik.errors.sizeLabel : undefined
                }
              >
                <Select
                  value={formik.values.sizeLabel}
                  onValueChange={(v) =>
                    void formik.setFieldValue('sizeLabel', v)
                  }
                >
                  <SelectTrigger id="size">
                    <SelectValue placeholder="Selecione…" />
                  </SelectTrigger>
                  <SelectContent>
                    {sizes.length === 0 ? (
                      <SelectEmpty message="Selecione um produto primeiro." />
                    ) : (
                      sizes.map((s) => (
                        <SelectItem key={s.id} value={s.label}>
                          {s.label}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </FormField>

              <FormField label="Cor" htmlFor="color">
                <Select
                  value={formik.values.colorName}
                  onValueChange={(v) =>
                    void formik.setFieldValue('colorName', v)
                  }
                >
                  <SelectTrigger id="color">
                    <SelectValue placeholder="(opcional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {colors.length === 0 ? (
                      <SelectEmpty message="Nenhuma cor neste produto." />
                    ) : (
                      colors.map((c) => (
                        <SelectItem key={c.id} value={c.name}>
                          {c.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </FormField>
            </div>
          </>
        )}

        <FormField
          label="Quantidade (+ entrada / − saída)"
          htmlFor="delta"
          required
          error={formik.touched.delta ? formik.errors.delta : undefined}
        >
          <Input
            id="delta"
            type="number"
            placeholder="+5 ou -2"
            {...formik.getFieldProps('delta')}
          />
        </FormField>

        <FormField
          label="Motivo"
          htmlFor="reason"
          required
          hint="Compra de matéria, perda, troca, conferência…"
          error={formik.touched.reason ? formik.errors.reason : undefined}
        >
          <Textarea id="reason" rows={3} {...formik.getFieldProps('reason')} />
        </FormField>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={adjust.isPending}>
            {adjust.isPending ? 'Aplicando…' : 'Aplicar ajuste'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
