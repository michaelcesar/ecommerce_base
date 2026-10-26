'use client';

import { Package, Plus, Search, TrendingDown } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { EmptyState } from '@/components/molecules/EmptyState';
import { TablePagination } from '@/components/molecules/TablePagination';
import { StockAdjustModal } from '@/components/organisms/StockAdjustModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
import { useStockOverview } from '@/hooks/useStockMovements';
import { cn } from '@/lib/utils';

const LOW_STOCK_THRESHOLD = 3;
const PAGE_SIZE = 20;

function AvailabilityBadge({ available }: { available: number }) {
  if (available === 0)
    return (
      <Badge variant="destructive" className="text-xs">
        Ruptura
      </Badge>
    );
  if (available <= LOW_STOCK_THRESHOLD)
    return (
      <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 text-xs">
        Baixo
      </Badge>
    );
  return (
    <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 text-xs">
      OK
    </Badge>
  );
}

/**
 * Tela de estoque — visão por produto.
 *
 * Lista todos os produtos com totais de estoque (quantity, reservado,
 * disponível) e badge de status. Clicar em um produto abre a tela de detalhe
 * com variantes individuais e histórico de movimentações.
 */
export default function StockPage() {
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useStockOverview({
    page,
    limit: PAGE_SIZE,
    search,
  });

  return (
    <div>
      <AdminPageHeader
        title="Estoque"
        description="Visão geral por produto — clique para ver variantes e movimentações."
        action={
          <Button onClick={() => setAdjustOpen(true)}>
            <Plus className="size-4" aria-hidden="true" />
            Ajustar estoque
          </Button>
        }
      />

      <div className="mb-6 max-w-sm">
        <Input
          placeholder="Buscar produto…"
          leftIcon={<Search />}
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
            { header: '', cell: 'media' },
            { header: 'Produto', cell: 'text' },
            { header: 'Qtd', cell: 'text' },
            { header: 'Reservado', cell: 'text' },
            { header: 'Disponível', cell: 'text' },
            { header: 'Status', cell: 'badge' },
            { header: '', cell: 'text' },
          ]}
          rows={8}
        />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="Nenhum produto encontrado"
          description={
            search
              ? `Sem resultados para "${search}".`
              : 'Cadastre produtos para gerenciar o estoque.'
          }
          action={
            !search ? (
              <Button asChild variant="outline">
                <Link href="/admin/produtos/novo">Novo produto</Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10" />
                <TableHead>Produto</TableHead>
                <TableHead className="text-right">Qtd</TableHead>
                <TableHead className="text-right">Reservado</TableHead>
                <TableHead className="text-right">Disponível</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((product) => (
                <TableRow
                  key={product.productId}
                  className="cursor-pointer hover:bg-muted/40"
                  onClick={() => {
                    window.location.href = `/admin/estoque/${product.productId}`;
                  }}
                >
                  <TableCell>
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        width={40}
                        height={40}
                        className="size-10 rounded-md object-cover"
                      />
                    ) : (
                      <div className="flex size-10 items-center justify-center rounded-md bg-muted">
                        <Package className="size-4 text-muted-foreground" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-sm">{product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {product.variants.length} variante
                      {product.variants.length !== 1 ? 's' : ''}
                    </p>
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-sm">
                    {product.totalQuantity}
                  </TableCell>
                  <TableCell
                    className={cn(
                      'text-right tabular-nums text-sm',
                      product.totalReserved > 0 && 'text-amber-600',
                    )}
                  >
                    {product.totalReserved}
                  </TableCell>
                  <TableCell
                    className={cn(
                      'text-right tabular-nums text-sm font-medium',
                      product.totalAvailable === 0
                        ? 'text-destructive'
                        : product.totalAvailable <= LOW_STOCK_THRESHOLD
                          ? 'text-amber-600'
                          : 'text-emerald-600',
                    )}
                  >
                    {product.totalAvailable}
                  </TableCell>
                  <TableCell>
                    <AvailabilityBadge available={product.totalAvailable} />
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground">
                      Ver detalhe →
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {data && data.meta.totalPages > 1 && (
        <TablePagination
          page={page}
          totalPages={data.meta.totalPages}
          total={data.meta.total}
          onPageChange={setPage}
        />
      )}

      {data && data.meta.total > 0 && (
        <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
          <TrendingDown className="size-3.5" />
          Threshold de ruptura: ≤ {LOW_STOCK_THRESHOLD} unidades disponíveis.
        </p>
      )}

      <StockAdjustModal
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
      />
    </div>
  );
}
