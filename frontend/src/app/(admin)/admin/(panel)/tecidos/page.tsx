'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { useConfirm } from '@/components/molecules/ConfirmDialog';
import { EmptyState } from '@/components/molecules/EmptyState';
import {
  TABLE_PAGE_SIZE,
  TableFillerRows,
  TablePagination,
} from '@/components/molecules/TablePagination';
import { FabricFormModal } from '@/components/organisms/FabricFormModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from '@/components/ui/table';
import { useAdminFabrics, useDeleteFabric } from '@/hooks/useAdminFabrics';
import { richTextToPlainText } from '@/lib/rich-text';
import type { Fabric } from '@/types/admin';

/**
 * Página de gestão dos tipos de tecido (lookup editável).
 *
 * Lista os tecidos cadastrados e permite criar, editar e remover. Os tecidos
 * alimentam as opções de badge de tecido no formulário de produto e a ordem
 * de exibição é alfabética (sem posição manual).
 */
export default function TecidosPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { data, isLoading } = useAdminFabrics({
    page,
    limit: TABLE_PAGE_SIZE,
    search: search || undefined,
  });
  const remove = useDeleteFabric();
  const confirm = useConfirm();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Fabric | undefined>(undefined);

  const pageFabrics = data?.items ?? [];
  const meta = data?.meta;

  const openCreate = () => {
    setEditing(undefined);
    setModalOpen(true);
  };

  const openEdit = (fabric: Fabric) => {
    setEditing(fabric);
    setModalOpen(true);
  };

  const handleDelete = async (fabric: Fabric) => {
    const ok = await confirm({
      title: 'Remover tecido?',
      description: `O tecido "${fabric.name}" será removido do CMS.`,
      confirmLabel: 'Remover',
    });
    if (ok) remove.mutate(fabric.id);
  };

  return (
    <div>
      <AdminPageHeader
        title="Tecidos"
        description="Tipos de tecido usados como opções no cadastro de produtos."
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            Novo tecido
          </Button>
        }
      />

      <div className="mb-6 max-w-sm">
        <Input
          placeholder="Buscar tecidos…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {isLoading ? (
        <TableSkeleton
          columns={[
            { header: 'Nome', cell: 'text', width: 'w-40' },
            { header: 'Descrição', cell: 'text' },
            { header: 'Ações', cell: 'actions', className: 'text-right' },
          ]}
        />
      ) : pageFabrics.length === 0 ? (
        <EmptyState
          title="Nenhum tecido"
          description="Cadastre os tipos de tecido (algodão, sarja, linho…) para usar nos produtos."
          action={<Button onClick={openCreate}>Novo tecido</Button>}
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageFabrics.map((fabric) => (
              <TableRow key={fabric.id}>
                <TableCell className="font-medium">{fabric.name}</TableCell>
                <TableCell className="max-w-md truncate text-sm text-muted-foreground">
                  {fabric.description
                    ? richTextToPlainText(fabric.description)
                    : '—'}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(fabric)}
                      aria-label={`Editar ${fabric.name}`}
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(fabric)}
                      aria-label={`Remover ${fabric.name}`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            <TableFillerRows current={pageFabrics.length} columns={3} />
          </TableBody>
        </Table>
      )}

      {meta && meta.totalPages > 1 ? (
        <TablePagination
          page={page}
          totalPages={meta.totalPages}
          total={meta.total}
          onPageChange={setPage}
        />
      ) : null}

      <FabricFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        fabric={editing}
      />
    </div>
  );
}
