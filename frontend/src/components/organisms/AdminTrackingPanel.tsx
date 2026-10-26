'use client';

import { useFormik } from 'formik';
import { useState } from 'react';
import * as Yup from 'yup';

import { FormField } from '@/components/molecules/FormField';
import { TrackingTimeline } from '@/components/molecules/TrackingTimeline';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import {
  useAddTrackingEvent,
  useAdminOrderTracking,
} from '@/hooks/useOrderTracking';

const schema = Yup.object({
  status: Yup.string().min(2, 'Informe o status.').required(),
  description: Yup.string().optional(),
  location: Yup.string().optional(),
});

/**
 * Painel de rastreio do admin: timeline + form para adicionar evento manual.
 *
 * Usado dentro do `OrderDetailModal`. Eventos automáticos (mudanças de status
 * do pedido) já aparecem aqui — o form é para registrar passos finos
 * ("Saiu para entrega às 14h", "Cliente reagendou", etc.).
 */
export function AdminTrackingPanel({ orderId }: { orderId: string }) {
  const tracking = useAdminOrderTracking(orderId);
  const addEvent = useAddTrackingEvent(orderId);
  const [showForm, setShowForm] = useState(false);

  const formik = useFormik({
    initialValues: { status: '', description: '', location: '' },
    validationSchema: schema,
    onSubmit: (values, helpers) => {
      addEvent.mutate(
        {
          status: values.status,
          description: values.description || undefined,
          location: values.location || undefined,
          isPrimary: false,
        },
        {
          onSuccess: () => {
            helpers.resetForm();
            setShowForm(false);
          },
        },
      );
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Linha do tempo
        </h3>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? 'Cancelar' : 'Adicionar evento'}
        </Button>
      </div>

      {tracking.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : (
        <TrackingTimeline events={tracking.data ?? []} />
      )}

      {showForm && (
        <form
          onSubmit={formik.handleSubmit}
          className="space-y-3 rounded-lg border border-border bg-muted/30 p-4"
        >
          <FormField
            label="Status"
            htmlFor="t-status"
            required
            error={formik.touched.status ? formik.errors.status : undefined}
          >
            <Input
              id="t-status"
              placeholder="Ex.: Postado nos Correios"
              {...formik.getFieldProps('status')}
            />
          </FormField>
          <FormField label="Detalhe" htmlFor="t-desc">
            <Textarea
              id="t-desc"
              rows={2}
              {...formik.getFieldProps('description')}
            />
          </FormField>
          <FormField label="Local" htmlFor="t-loc">
            <Input
              id="t-loc"
              placeholder="Ex.: CD Cajamar/SP"
              {...formik.getFieldProps('location')}
            />
          </FormField>
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={addEvent.isPending}>
              Adicionar
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
