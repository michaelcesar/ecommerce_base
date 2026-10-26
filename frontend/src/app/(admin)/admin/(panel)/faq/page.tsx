'use client';

import { Edit, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { useConfirm } from '@/components/molecules/ConfirmDialog';
import { EmptyState } from '@/components/molecules/EmptyState';
import { FaqFormModal } from '@/components/organisms/FaqFormModal';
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
import { useAdminFaq, useDeleteFaq } from '@/hooks/useAdminPages';
import type { FaqItem } from '@/types/admin';

/** Listagem CRUD de perguntas do FAQ. */
export default function AdminFaqPage() {
  const { data, isLoading } = useAdminFaq({ limit: 100 });
  const remove = useDeleteFaq();
  const confirm = useConfirm();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<FaqItem | null>(null);

  const openCreate = () => {
    setEditing(null);
    setOpen(true);
  };

  const openEdit = (item: FaqItem) => {
    setEditing(item);
    setOpen(true);
  };

  const handleDelete = async (item: FaqItem) => {
    const ok = await confirm({
      title: 'Remover pergunta?',
      description: `A pergunta "${item.question}" deixará de aparecer no FAQ.`,
      confirmLabel: 'Remover',
    });
    if (ok) remove.mutate(item.id);
  };

  const items = data?.items ?? [];

  return (
    <div>
      <AdminPageHeader
        title="FAQ"
        description="Perguntas frequentes da vitrine."
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            Nova pergunta
          </Button>
        }
      />

      {isLoading ? (
        <TableSkeleton
          columns={[
            { header: 'Pergunta', width: 'w-48' },
            { header: 'Categoria', width: 'w-32' },
            { header: 'Status', cell: 'badge' },
            { header: 'Ações', cell: 'actions', className: 'text-right' },
          ]}
          rows={6}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="FAQ vazio"
          description="Adicione perguntas frequentes."
          action={
            <Button onClick={openCreate}>
              <Plus className="size-4" aria-hidden="true" />
              Nova pergunta
            </Button>
          }
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pergunta</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.question}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {item.category ?? '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.isActive ? 'default' : 'secondary'}>
                      {item.isActive ? 'Ativa' : 'Inativa'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Editar"
                        onClick={() => openEdit(item)}
                      >
                        <Edit className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Remover"
                        onClick={() => handleDelete(item)}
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

      <FaqFormModal open={open} onClose={() => setOpen(false)} item={editing} />
    </div>
  );
}
