'use client';

import { Edit, Package, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { useConfirm } from '@/components/molecules/ConfirmDialog';
import { EmptyState } from '@/components/molecules/EmptyState';
import {
  TABLE_PAGE_SIZE,
  TableFillerRows,
  TablePagination,
} from '@/components/molecules/TablePagination';
import { StatusBadge } from '@/components/molecules/StatusBadge';
import { KitFormModal } from '@/components/organisms/KitFormModal';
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
import { useAdminKits, useDeleteKit } from '@/hooks/useAdminKits';
import { formatCurrency } from '@/lib/utils';
import type { AdminKit } from '@/types/admin';

export default function KitsPage() {
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminKit | undefined>();

  const { data, isLoading } = useAdminKits({ page, limit: TABLE_PAGE_SIZE });
  const removeMutation = useDeleteKit();
  const confirm = useConfirm();
  const meta = data?.meta;

  const handleDelete = async (kit: AdminKit) => {
    const ok = await confirm({
      title: 'Remover kit?',
      description: `O look "${kit.name}" será removido do CMS.`,
      confirmLabel: 'Remover',
    });
    if (ok) removeMutation.mutate(kit.id);
  };

  const openCreate = () => {
    setEditing(undefined);
    setModalOpen(true);
  };

  const openEdit = (kit: AdminKit) => {
    setEditing(kit);
    setModalOpen(true);
  };

  const kits = data?.items ?? [];

  return (
    <div>
      <AdminPageHeader
        title="Kits / Looks"
        description="Agrupe produtos em kits temáticos com precificação automática ou manual."
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            Novo kit
          </Button>
        }
      />

      {isLoading ? (
        <TableSkeleton
          columns={[
            { header: 'Nome', width: 'w-40' },
            { header: 'SKU', width: 'w-20' },
            { header: 'Produtos', cell: 'badge' },
            { header: 'Preço', width: 'w-24' },
            { header: 'Status', cell: 'badge' },
            { header: 'Ações', cell: 'actions', className: 'text-right' },
          ]}
          rows={6}
        />
      ) : kits.length === 0 && page === 1 ? (
        <EmptyState
          title="Nenhum kit cadastrado"
          description="Crie kits agrupando produtos para montar looks completos."
          action={
            <Button onClick={openCreate}>
              <Plus className="size-4" />
              Criar kit
            </Button>
          }
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Produtos</TableHead>
                <TableHead>Preço</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {kits.map((kit) => (
                <TableRow key={kit.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Package className="size-4 text-muted-foreground" />
                      <span className="font-medium">{kit.name}</span>
                    </div>
                    {kit.brand && (
                      <span className="text-xs text-muted-foreground">
                        {kit.brand}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {kit.sku}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {kit.items.length} produto
                      {kit.items.length !== 1 ? 's' : ''}
                    </Badge>
                  </TableCell>
                  <TableCell className="tabular-nums">
                    <div>{formatCurrency(kit.effectivePrice)}</div>
                    {kit.compareAtPrice && (
                      <div className="text-xs text-muted-foreground line-through">
                        {formatCurrency(Number(kit.compareAtPrice))}
                      </div>
                    )}
                    {!kit.priceOverride && (
                      <Badge variant="outline" className="mt-0.5 text-xs">
                        automático
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={kit.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => openEdit(kit)}
                        aria-label="Editar"
                      >
                        <Edit className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDelete(kit)}
                        aria-label="Remover"
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              <TableFillerRows current={kits.length} columns={6} />
            </TableBody>
          </Table>
        </Card>
      )}

      {!isLoading && (kits.length > 0 || page > 1) ? (
        <TablePagination
          page={meta?.page ?? page}
          totalPages={meta?.totalPages ?? 1}
          total={meta?.total}
          onPageChange={setPage}
        />
      ) : null}

      <KitFormModal
        open={modalOpen}
        kit={editing}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
