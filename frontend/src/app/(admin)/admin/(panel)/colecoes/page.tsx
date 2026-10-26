'use client';

import { Pencil, Plus, Star, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { useConfirm } from '@/components/molecules/ConfirmDialog';
import { EmptyState } from '@/components/molecules/EmptyState';
import {
  TABLE_PAGE_SIZE,
  TableFillerRows,
  TablePagination,
} from '@/components/molecules/TablePagination';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from '@/components/ui/table';
import {
  useAdminCollections,
  useDeleteCollection,
} from '@/hooks/useAdminCollections';
import type { Collection } from '@/types/catalog';

/**
 * Página de gestão de coleções.
 *
 * Lista as coleções (com indicação de destaque) e leva às telas dedicadas de
 * criação/edição (mesmo padrão de produtos/categorias). A remoção usa o modal
 * global de confirmação.
 */
export default function CollectionsAdminPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminCollections({
    page,
    limit: TABLE_PAGE_SIZE,
  });
  const remove = useDeleteCollection();
  const confirm = useConfirm();
  const meta = data?.meta;

  const handleDelete = async (collection: Collection) => {
    const ok = await confirm({
      title: 'Remover coleção?',
      description: `A coleção "${collection.name}" será removida do CMS.`,
      confirmLabel: 'Remover',
    });
    if (ok) remove.mutate(collection.id);
  };

  const collections = data?.items ?? [];

  return (
    <div>
      <AdminPageHeader
        title="Coleções"
        description="Curadoria de peças e destaques da vitrine."
        action={
          <Button asChild>
            <Link href="/admin/colecoes/nova">
              <Plus className="size-4" aria-hidden="true" />
              Nova coleção
            </Link>
          </Button>
        }
      />

      {isLoading ? (
        <TableSkeleton
          columns={[
            { header: 'Nome', cell: 'text', width: 'w-32' },
            { header: 'Slug', cell: 'text', width: 'w-24' },
            { header: 'Produtos', cell: 'text', width: 'w-10' },
            { header: 'Destaque', cell: 'badge' },
            { header: 'Ações', cell: 'actions', className: 'text-right' },
          ]}
        />
      ) : collections.length === 0 && page === 1 ? (
        <EmptyState
          title="Nenhuma coleção"
          description="Crie uma coleção para agrupar e destacar produtos."
          action={
            <Button asChild>
              <Link href="/admin/colecoes/nova">
                <Plus className="size-4" aria-hidden="true" />
                Nova coleção
              </Link>
            </Button>
          }
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Produtos</TableHead>
              <TableHead>Destaque</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {collections.map((collection) => (
              <TableRow key={collection.id}>
                <TableCell className="font-medium">
                  <Link
                    href={`/admin/colecoes/${collection.id}`}
                    className="hover:underline"
                  >
                    {collection.name}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {collection.slug}
                </TableCell>
                <TableCell className="tabular-nums">
                  {collection._count?.products ?? 0}
                </TableCell>
                <TableCell>
                  {collection.isFeatured ? (
                    <Star
                      className="size-4 fill-current"
                      aria-label="Em destaque"
                    />
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button asChild variant="ghost" size="sm">
                      <Link
                        href={`/admin/colecoes/${collection.id}`}
                        aria-label={`Editar ${collection.name}`}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(collection)}
                      aria-label={`Remover ${collection.name}`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            <TableFillerRows current={collections.length} columns={5} />
          </TableBody>
        </Table>
      )}

      {!isLoading && (collections.length > 0 || page > 1) ? (
        <TablePagination
          page={meta?.page ?? page}
          totalPages={meta?.totalPages ?? 1}
          total={meta?.total}
          onPageChange={setPage}
        />
      ) : null}
    </div>
  );
}
