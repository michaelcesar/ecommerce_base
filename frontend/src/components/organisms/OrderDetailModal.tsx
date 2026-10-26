'use client';

import { useFormik } from 'formik';
import { ExternalLink } from 'lucide-react';
import * as Yup from 'yup';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FormField } from '@/components/molecules/FormField';
import { Modal } from '@/components/molecules/Modal';
import { AdminTrackingPanel } from '@/components/organisms/AdminTrackingPanel';
import { useUpdateOrder } from '@/hooks/useAdminOrders';
import { STATUS_LABEL } from '@/lib/order-status';
import { formatCurrency } from '@/lib/utils';
import type { AdminOrder, OrderStatus } from '@/types/admin';

/**
 * Esquema de validação da edição de pedido.
 */
const updateSchema = Yup.object({
  status: Yup.string().oneOf(Object.keys(STATUS_LABEL)).required(),
  trackingCode: Yup.string().max(100).optional(),
  notes: Yup.string().max(500).optional(),
});

/**
 * Modal de detalhe e edição de um pedido.
 *
 * Exibe cliente, itens e total do pedido e permite alterar status, código de
 * rastreio e observações internas. A submissão usa o mesmo mutation
 * ({@link useUpdateOrder}) consumido pela tabela e pelo Kanban, garantindo um
 * único ponto de escrita. Extraído da página para ser compartilhado entre as
 * duas visualizações.
 *
 * @param props.order - Pedido a editar.
 * @param props.open - Visibilidade do modal.
 * @param props.onClose - Callback de fechamento.
 */
export function OrderDetailModal({
  order,
  open,
  onClose,
}: {
  order: AdminOrder;
  open: boolean;
  onClose: () => void;
}) {
  const update = useUpdateOrder();

  const formik = useFormik({
    initialValues: {
      status: order.status,
      trackingCode: order.trackingCode ?? '',
      notes: order.notes ?? '',
    },
    validationSchema: updateSchema,
    validateOnChange: true,
    enableReinitialize: true,
    onSubmit: (values) => {
      update.mutate(
        {
          id: order.id,
          data: {
            status: values.status as OrderStatus,
            trackingCode: values.trackingCode || undefined,
            notes: values.notes || undefined,
          },
        },
        { onSuccess: onClose },
      );
    },
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Pedido #${order.id.slice(-8).toUpperCase()}`}
      className="max-w-2xl"
    >
      <Tabs defaultValue="detail" className="mb-4">
        <TabsList>
          <TabsTrigger value="detail">Detalhes</TabsTrigger>
          <TabsTrigger value="tracking">Rastreio</TabsTrigger>
        </TabsList>
        <TabsContent value="tracking" className="pt-4">
          <AdminTrackingPanel orderId={order.id} />
        </TabsContent>
        <TabsContent value="detail" className="pt-4">
          <div className="space-y-5">
            <div className="rounded-lg border border-border p-4 space-y-1.5">
              <p className="text-xs text-muted-foreground">Cliente</p>
              {order.customer ? (
                <>
                  <p className="text-sm font-medium">{order.customer.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.customer.email}
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  Convidado (sem conta)
                </p>
              )}
              <p className="text-xs text-muted-foreground pt-1">
                {new Date(order.createdAt).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Itens
              </p>
              <ul className="divide-y divide-border rounded-lg border border-border">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between px-4 py-3 text-sm"
                  >
                    <span>
                      {item.productName}{' '}
                      <span className="text-muted-foreground">
                        ({item.sizeLabel})
                      </span>
                      {item.quantity > 1 ? (
                        <span className="text-muted-foreground">
                          {' '}
                          ×{item.quantity}
                        </span>
                      ) : null}
                    </span>
                    <span className="tabular-nums">
                      {formatCurrency(Number(item.unitPrice) * item.quantity)}
                    </span>
                  </li>
                ))}
                {order.shippingPrice ? (
                  <li className="flex items-center justify-between px-4 py-3 text-xs text-muted-foreground">
                    <span>
                      Frete · {order.shippingCarrier} · {order.shippingService}
                      {order.shippingDeadline
                        ? ` · ${order.shippingDeadline}d`
                        : ''}
                    </span>
                    <span className="tabular-nums">
                      {formatCurrency(Number(order.shippingPrice))}
                    </span>
                  </li>
                ) : null}
                <li className="flex items-center justify-between px-4 py-3 font-semibold text-sm bg-muted/30">
                  <span>Total</span>
                  <span className="tabular-nums">
                    {formatCurrency(Number(order.total))}
                  </span>
                </li>
              </ul>
              {order.shippingCep ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  Envio para CEP {order.shippingCep}
                </p>
              ) : null}
            </div>

            <form onSubmit={formik.handleSubmit} className="space-y-4">
              <FormField
                label="Status"
                htmlFor="o-status"
                error={formik.touched.status ? formik.errors.status : undefined}
              >
                <Select
                  value={formik.values.status}
                  onValueChange={(value) =>
                    formik.setFieldValue('status', value)
                  }
                >
                  <SelectTrigger id="o-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => (
                      <SelectItem key={s} value={s}>
                        {STATUS_LABEL[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>

              <FormField
                label="Código de rastreio"
                htmlFor="o-tracking"
                hint="Ex.: BR123456789BR (Correios) ou código da transportadora."
                error={
                  formik.touched.trackingCode
                    ? formik.errors.trackingCode
                    : undefined
                }
              >
                <div className="flex gap-2">
                  <Input
                    id="o-tracking"
                    placeholder="BR123456789BR"
                    className="flex-1"
                    {...formik.getFieldProps('trackingCode')}
                  />
                  {formik.values.trackingCode ? (
                    <a
                      href={`https://rastreamento.correios.com.br/app/index.php?objetos=${formik.values.trackingCode}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 rounded-md border border-border px-3 text-xs text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                      Rastrear
                    </a>
                  ) : null}
                </div>
              </FormField>

              <FormField
                label="Observações internas"
                htmlFor="o-notes"
                error={formik.touched.notes ? formik.errors.notes : undefined}
              >
                <Input
                  id="o-notes"
                  placeholder="Nota interna sobre o pedido…"
                  {...formik.getFieldProps('notes')}
                />
              </FormField>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={update.isPending || !formik.isValid}
                >
                  {update.isPending ? 'Salvando…' : 'Salvar alterações'}
                </Button>
              </div>
            </form>
          </div>
        </TabsContent>
      </Tabs>
    </Modal>
  );
}
