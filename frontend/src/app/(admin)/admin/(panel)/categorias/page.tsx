'use client';

import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  useAdminCategories,
  useDeleteCategory,
} from '@/hooks/useAdminCategories';
import type { Category } from '@/types/catalog';

/**
 * Página de gestão de categorias.
 *
 * Lista as categorias com busca e leva às telas dedicadas de criação/edição
 * (mesmo padrão de produtos). A remoção usa o modal global de confirmação.
 */
export default function CategoriesAdminPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAdminCategories({
    search,
    page,
    limit: TABLE_PAGE_SIZE,
  });
  const remove = useDeleteCategory();
  const confirm = useConfirm();
  const meta = data?.meta;

  const handleDelete = async (category: Category) => {
    const ok = await confirm({
      title: 'Remover categoria?',
      description: `A categoria "${category.name}" será removida do CMS.`,
      confirmLabel: 'Remover',
    });
    if (ok) remove.mutate(category.id);
  };

  const categories = data?.items ?? [];

  return (
    <div>
      <AdminPageHeader
        title="Categorias"
        description="Organize a taxonomia da loja."
        action={
          <Button asChild>
            <Link href="/admin/categorias/nova">
              <Plus className="size-4" aria-hidden="true" />
              Nova categoria
            </Link>
          </Button>
        }
      />

      <div className="mb-6 max-w-sm">
        <Input
          placeholder="Buscar categorias…"
          leftIcon={<Search />}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
      </div>

      {isLoading ? (
        <TableSkeleton
          columns={[
            { header: 'Nome', cell: 'text', width: 'w-32' },
            { header: 'Slug', cell: 'text', width: 'w-24' },
            { header: 'Produtos', cell: 'text', width: 'w-10' },
            { header: 'Ações', cell: 'actions', className: 'text-right' },
          ]}
        />
      ) : categories.length === 0 && page === 1 && !search ? (
        <EmptyState
          title="Nenhuma categoria"
          description="Crie a primeira categoria para começar a organizar o catálogo."
          action={
            <Button asChild>
              <Link href="/admin/categorias/nova">
                <Plus className="size-4" aria-hidden="true" />
                Nova categoria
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
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell className="font-medium">
                  <Link
                    href={`/admin/categorias/${category.id}`}
                    className="hover:underline"
                  >
                    {category.name}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {category.slug}
                </TableCell>
                <TableCell className="tabular-nums">
                  {category._count?.products ?? 0}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button asChild variant="ghost" size="sm">
                      <Link
                        href={`/admin/categorias/${category.id}`}
                        aria-label={`Editar ${category.name}`}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(category)}
                      aria-label={`Remover ${category.name}`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            <TableFillerRows current={categories.length} columns={4} />
          </TableBody>
        </Table>
      )}

      {!isLoading && (categories.length > 0 || page > 1 || Boolean(search)) ? (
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
