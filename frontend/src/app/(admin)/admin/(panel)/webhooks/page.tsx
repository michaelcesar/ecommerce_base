'use client';

import { Edit, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { useConfirm } from '@/components/molecules/ConfirmDialog';
import { EmptyState } from '@/components/molecules/EmptyState';
import { WebhookFormModal } from '@/components/organisms/WebhookFormModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from '@/components/ui/table';
import { useAdminWebhooks, useDeleteWebhook } from '@/hooks/useAdminWebhooks';
import type { OutboundWebhook } from '@/types/admin';

/** Lista CRUD dos webhooks de saída. */
export default function WebhooksAdminPage() {
  const { data, isLoading } = useAdminWebhooks({ limit: 100 });
  const remove = useDeleteWebhook();
  const confirm = useConfirm();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<OutboundWebhook | null>(null);

  const openCreate = () => {
    setEditing(null);
    setOpen(true);
  };

  const openEdit = (webhook: OutboundWebhook) => {
    setEditing(webhook);
    setOpen(true);
  };

  const handleDelete = async (webhook: OutboundWebhook) => {
    const ok = await confirm({
      title: 'Remover webhook?',
      description: `O webhook "${webhook.label}" deixará de notificar a URL configurada.`,
      confirmLabel: 'Remover',
    });
    if (ok) remove.mutate(webhook.id);
  };

  const webhooks = data?.items ?? [];

  return (
    <div>
      <AdminPageHeader
        title="Webhooks"
        description="Notifique sistemas externos (Slack, Discord, ERP) quando algo acontecer."
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            Novo webhook
          </Button>
        }
      />

      {isLoading ? (
        <TableSkeleton
          columns={[
            { header: 'Rótulo', cell: 'text' },
            { header: 'Evento', cell: 'text' },
            { header: 'URL', cell: 'text' },
            { header: 'Status', cell: 'badge' },
            { header: 'Ações', cell: 'actions' },
          ]}
          rows={4}
        />
      ) : webhooks.length === 0 ? (
        <EmptyState
          title="Nenhum webhook cadastrado"
          description="Crie um para notificar sistemas externos automaticamente."
          action={
            <Button onClick={openCreate}>
              <Plus className="size-4" aria-hidden="true" />
              Novo webhook
            </Button>
          }
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rótulo</TableHead>
                <TableHead>Evento</TableHead>
                <TableHead>URL</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {webhooks.map((webhook) => (
                <TableRow key={webhook.id}>
                  <TableCell className="font-medium">{webhook.label}</TableCell>
                  <TableCell className="font-mono text-xs">
                    {webhook.event}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground truncate max-w-xs">
                    {webhook.url}
                  </TableCell>
                  <TableCell>
                    <Badge variant={webhook.isActive ? 'default' : 'secondary'}>
                      {webhook.isActive ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Editar"
                        onClick={() => openEdit(webhook)}
                      >
                        <Edit className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Remover"
                        onClick={() => handleDelete(webhook)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <WebhookFormModal
        open={open}
        onClose={() => setOpen(false)}
        webhook={editing}
      />
    </div>
  );
}
