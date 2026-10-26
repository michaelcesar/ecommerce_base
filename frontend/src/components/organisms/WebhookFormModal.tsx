'use client';

import { useFormik } from 'formik';
import { KeyRound, Link2, Tag } from 'lucide-react';
import * as Yup from 'yup';

import { FormField } from '@/components/molecules/FormField';
import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCreateWebhook, useUpdateWebhook } from '@/hooks/useAdminWebhooks';
import type {
  OutboundWebhook,
  OutboundWebhookEvent,
  WebhookInput,
} from '@/types/admin';

const schema = Yup.object({
  label: Yup.string().min(2).required('Obrigatório.'),
  url: Yup.string().url('URL inválida.').required('Obrigatório.'),
  event: Yup.string().required('Selecione um evento.'),
});

const EVENTS: { value: OutboundWebhookEvent; label: string }[] = [
  { value: 'order_created', label: 'Pedido criado' },
  { value: 'order_confirmed', label: 'Pedido confirmado' },
  { value: 'order_cancelled', label: 'Pedido cancelado' },
  { value: 'order_status_changed', label: 'Status do pedido mudou' },
  { value: 'review_pending', label: 'Avaliação pendente' },
  { value: 'stock_low', label: 'Estoque baixo' },
];

/** Modal de criação/edição de webhook de saída. */
export function WebhookFormModal({
  open,
  onClose,
  webhook,
}: {
  open: boolean;
  onClose: () => void;
  webhook?: OutboundWebhook | null;
}) {
  const create = useCreateWebhook();
  const update = useUpdateWebhook();

  const formik = useFormik<WebhookInput>({
    enableReinitialize: true,
    initialValues: webhook
      ? {
          label: webhook.label,
          url: webhook.url,
          event: webhook.event,
          secret: webhook.secret,
          isActive: webhook.isActive,
        }
      : {
          label: '',
          url: '',
          event: 'order_created',
          secret: '',
          isActive: true,
        },
    validationSchema: schema,
    onSubmit: (values) => {
      const payload: WebhookInput = {
        ...values,
        secret: values.secret || undefined,
      };
      const onSuccess = () => onClose();
      if (webhook) {
        update.mutate({ id: webhook.id, data: payload }, { onSuccess });
      } else {
        create.mutate(payload, { onSuccess });
      }
    },
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={webhook ? 'Editar webhook' : 'Novo webhook'}
    >
      <form onSubmit={formik.handleSubmit} className="space-y-4">
        <FormField
          label="Rótulo"
          htmlFor="w-label"
          required
          error={formik.touched.label ? formik.errors.label : undefined}
        >
          <Input
            id="w-label"
            placeholder="Slack #vendas"
            leftIcon={<Tag />}
            {...formik.getFieldProps('label')}
          />
        </FormField>
        <FormField
          label="URL"
          htmlFor="w-url"
          required
          error={formik.touched.url ? formik.errors.url : undefined}
        >
          <Input
            id="w-url"
            placeholder="https://hooks.slack.com/services/…"
            leftIcon={<Link2 />}
            {...formik.getFieldProps('url')}
          />
        </FormField>
        <FormField
          label="Evento"
          htmlFor="w-event"
          required
          error={formik.touched.event ? formik.errors.event : undefined}
        >
          <Select
            value={formik.values.event}
            onValueChange={(value) =>
              formik.setFieldValue('event', value as OutboundWebhookEvent)
            }
          >
            <SelectTrigger id="w-event">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EVENTS.map((event) => (
                <SelectItem key={event.value} value={event.value}>
                  {event.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
        <FormField
          label="Segredo HMAC"
          htmlFor="w-secret"
          hint="Vazio = geramos aleatório no servidor."
        >
          <Input
            id="w-secret"
            leftIcon={<KeyRound />}
            {...formik.getFieldProps('secret')}
          />
        </FormField>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={formik.values.isActive ?? true}
            onChange={(event) =>
              formik.setFieldValue('isActive', event.target.checked)
            }
          />
          Ativo
        </label>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={create.isPending || update.isPending}>
            Salvar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
