'use client';

import { Copy, FileUp, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import Image from 'next/image';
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
import { StatusBadge } from '@/components/molecules/StatusBadge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from '@/components/ui/table';
import { ImportProductsModal } from '@/components/organisms/ImportProductsModal';
import {
  useAdminProducts,
  useDeleteProduct,
  useDuplicateProduct,
} from '@/hooks/useAdminProducts';
import { formatCurrency } from '@/lib/utils';
import type { Product } from '@/types/catalog';

/**
 * Página de listagem de produtos (gestão).
 *
 * Exibe todos os produtos (qualquer status) com capa, SKU, categoria, preço e
 * status, com busca e ações de edição/remoção. "Novo produto" leva ao
 * formulário de criação.
 */
export default function ProductsAdminPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAdminProducts({
    search,
    page,
    limit: TABLE_PAGE_SIZE,
  });
  const remove = useDeleteProduct();
  const duplicate = useDuplicateProduct();
  const confirm = useConfirm();
  const meta = data?.meta;

  const handleDelete = async (product: Product) => {
    const ok = await confirm({
      title: 'Remover produto?',
      description: `Esta ação não pode ser desfeita. O produto "${product.name}" e seu estoque serão removidos.`,
      confirmLabel: 'Remover',
    });
    if (ok) remove.mutate(product.id);
  };

  const handleDuplicate = async (product: Product) => {
    const ok = await confirm({
      title: 'Duplicar produto?',
      description: `Uma cópia de "${product.name}" será criada como rascunho. As imagens não são copiadas.`,
      confirmLabel: 'Duplicar',
      tone: 'default',
    });
    if (ok) duplicate.mutate(product.id);
  };

  const products = data?.items ?? [];
  const [importOpen, setImportOpen] = useState(false);

  return (
    <div>
      <AdminPageHeader
        title="Produtos"
        description="Catálogo, estoque e galeria de imagens."
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setImportOpen(true)}>
              <FileUp className="size-4" aria-hidden="true" />
              Importar CSV
            </Button>
            <Button asChild>
              <Link href="/admin/produtos/novo">
                <Plus className="size-4" aria-hidden="true" />
                Novo produto
              </Link>
            </Button>
          </div>
        }
      />

      <ImportProductsModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
      />

      <div className="mb-6 max-w-sm">
        <Input
          placeholder="Buscar produtos…"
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
            { header: 'Produto', cell: 'media' },
            { header: 'SKU', cell: 'text', width: 'w-20' },
            { header: 'Categoria', cell: 'text', width: 'w-24' },
            { header: 'Preço', cell: 'price' },
            { header: 'Status', cell: 'badge' },
            { header: 'Ações', cell: 'actions', className: 'text-right' },
          ]}
        />
      ) : products.length === 0 && page === 1 && !search ? (
        <EmptyState
          title="Nenhum produto"
          description="Crie seu primeiro produto para preencher a vitrine."
          action={
            <Button asChild>
              <Link href="/admin/produtos/novo">Novo produto</Link>
            </Button>
          }
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Preço</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => {
              const cover =
                product.images.find((image) => image.isPrimary) ??
                product.images[0];
              return (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                        {cover ? (
                          <Image
                            src={cover.url}
                            alt={product.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <Link
                        href={`/admin/produtos/${product.id}`}
                        className="font-medium hover:underline"
                      >
                        {product.name}
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {product.sku}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {product.category.name}
                  </TableCell>
                  <TableCell>{formatCurrency(Number(product.price))}</TableCell>
                  <TableCell>
                    <StatusBadge status={product.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button asChild variant="ghost" size="sm">
                        <Link
                          href={`/admin/produtos/${product.id}`}
                          aria-label={`Editar ${product.name}`}
                        >
                          <Pencil className="size-4" aria-hidden="true" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDuplicate(product)}
                        disabled={duplicate.isPending}
                        aria-label={`Duplicar ${product.name}`}
                      >
                        <Copy className="size-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(product)}
                        aria-label={`Remover ${product.name}`}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
            <TableFillerRows current={products.length} columns={6} />
          </TableBody>
        </Table>
      )}

      {!isLoading && (products.length > 0 || page > 1 || Boolean(search)) ? (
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
