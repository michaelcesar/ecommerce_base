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
import { BrandFormModal } from '@/components/organisms/BrandFormModal';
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
import { useAdminBrands, useDeleteBrand } from '@/hooks/useAdminBrands';
import { richTextToPlainText } from '@/lib/rich-text';
import type { Brand } from '@/types/admin';

/**
 * Gestão de marcas (lookup editável).
 *
 * As marcas alimentam os chips de marca no formulário de produto — mesmo
 * fluxo das categorias. Cada produto guarda o **nome** da marca em
 * `Product.brand` (estratégia idêntica aos tecidos), evitando migração
 * disruptiva sobre produtos legados.
 */
export default function MarcasPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { data, isLoading } = useAdminBrands({
    page,
    limit: TABLE_PAGE_SIZE,
    search: search || undefined,
  });
  const remove = useDeleteBrand();
  const confirm = useConfirm();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | undefined>(undefined);

  const pageBrands = data?.items ?? [];
  const meta = data?.meta;

  const openCreate = () => {
    setEditing(undefined);
    setModalOpen(true);
  };

  const openEdit = (brand: Brand) => {
    setEditing(brand);
    setModalOpen(true);
  };

  const handleDelete = async (brand: Brand) => {
    const ok = await confirm({
      title: 'Remover marca?',
      description: `A marca "${brand.name}" será removida do CMS.`,
      confirmLabel: 'Remover',
    });
    if (ok) remove.mutate(brand.id);
  };

  return (
    <div>
      <AdminPageHeader
        title="Marcas"
        description="Marcas usadas como opção no cadastro de produtos."
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            Nova marca
          </Button>
        }
      />

      <div className="mb-6 max-w-sm">
        <Input
          placeholder="Buscar marcas…"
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
      ) : pageBrands.length === 0 ? (
        <EmptyState
          title="Nenhuma marca"
          description="Cadastre as marcas para usar como opção nos produtos."
          action={<Button onClick={openCreate}>Nova marca</Button>}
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
            {pageBrands.map((brand) => (
              <TableRow key={brand.id}>
                <TableCell className="font-medium">{brand.name}</TableCell>
                <TableCell className="max-w-md truncate text-sm text-muted-foreground">
                  {brand.description
                    ? richTextToPlainText(brand.description)
                    : '—'}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(brand)}
                      aria-label={`Editar ${brand.name}`}
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(brand)}
                      aria-label={`Remover ${brand.name}`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            <TableFillerRows current={pageBrands.length} columns={3} />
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

      <BrandFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        brand={editing}
      />
    </div>
  );
}
