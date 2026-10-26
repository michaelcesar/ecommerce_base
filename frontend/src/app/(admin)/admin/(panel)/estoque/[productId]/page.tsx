'use client';

import { ArrowLeft, Package, SlidersHorizontal } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';

import { EmptyState } from '@/components/molecules/EmptyState';
import {
  StockAdjustModal,
  type AdjustTarget,
} from '@/components/organisms/StockAdjustModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useStockMovements, useStockOverview } from '@/hooks/useStockMovements';
import { cn } from '@/lib/utils';
import type { VariantStock } from '@/types/admin';

const LOW_STOCK_THRESHOLD = 3;

const MOVEMENT_KIND_LABELS: Record<string, string> = {
  ADJUSTMENT_IN: 'Entrada manual',
  ADJUSTMENT_OUT: 'Saída manual',
  ORDER_RESERVED: 'Reservado (pedido)',
  ORDER_RELEASED: 'Liberado (pedido)',
  ORDER_DEDUCTED: 'Deduzido (pedido)',
  ORDER_RETURNED: 'Devolvido',
};

function KpiCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: number;
  highlight?: 'ok' | 'warn' | 'danger';
}) {
  return (
    <Card>
      <CardHeader className="pb-1 pt-4">
        <CardTitle className="text-xs font-medium text-muted-foreground">
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent className="pb-4">
        <p
          className={cn(
            'text-3xl font-bold tabular-nums',
            highlight === 'danger' && 'text-destructive',
            highlight === 'warn' && 'text-amber-600',
            highlight === 'ok' && 'text-emerald-600',
          )}
        >
          {value}
        </p>
      </CardContent>
    </Card>
  );
}

function VariantRow({
  variant,
  productId,
  productName,
  onAdjust,
}: {
  variant: VariantStock;
  productId: string;
  productName: string;
  onAdjust: (target: AdjustTarget) => void;
}) {
  const availHighlight =
    variant.available === 0
      ? 'danger'
      : variant.available <= LOW_STOCK_THRESHOLD
        ? 'warn'
        : 'ok';

  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-2">
          {variant.hexCode && (
            <span
              className="inline-block size-3 shrink-0 rounded-full border border-border"
              style={{ backgroundColor: variant.hexCode }}
            />
          )}
          <span className="text-sm">{variant.colorName ?? '—'}</span>
        </div>
      </TableCell>
      <TableCell className="text-sm font-medium">{variant.sizeLabel}</TableCell>
      <TableCell className="text-right tabular-nums text-sm">
        {variant.quantity}
      </TableCell>
      <TableCell
        className={cn(
          'text-right tabular-nums text-sm',
          variant.reserved > 0 && 'text-amber-600',
        )}
      >
        {variant.reserved}
      </TableCell>
      <TableCell
        className={cn(
          'text-right tabular-nums text-sm font-medium',
          availHighlight === 'danger' && 'text-destructive',
          availHighlight === 'warn' && 'text-amber-600',
          availHighlight === 'ok' && 'text-emerald-600',
        )}
      >
        {variant.available}
      </TableCell>
      <TableCell>
        {variant.available === 0 ? (
          <Badge variant="destructive" className="text-xs">
            Ruptura
          </Badge>
        ) : variant.available <= LOW_STOCK_THRESHOLD ? (
          <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 text-xs">
            Baixo
          </Badge>
        ) : (
          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 text-xs">
            OK
          </Badge>
        )}
      </TableCell>
      <TableCell className="text-right">
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            onAdjust({
              productId,
              productName,
              sizeLabel: variant.sizeLabel,
              colorName: variant.colorName,
            })
          }
        >
          <SlidersHorizontal className="size-3.5" />
          Ajustar
        </Button>
      </TableCell>
    </TableRow>
  );
}

/**
 * Detalhe de estoque de um produto.
 *
 * Exibe KPIs (total/reservado/disponível), tabela de variantes com botão de
 * ajuste individual e histórico de movimentações filtrado pelo produto.
 */
export default function StockDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const [target, setTarget] = useState<AdjustTarget | null>(null);
  const [movPage, setMovPage] = useState(1);

  const { data: overview, isLoading: overviewLoading } = useStockOverview({
    productId,
    limit: 1,
  });

  const { data: movements, isLoading: movLoading } = useStockMovements(
    { page: movPage, limit: 20 },
    productId,
  );

  const product = overview?.items[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon" className="shrink-0">
          <Link href="/admin/estoque" aria-label="Voltar ao estoque">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        {overviewLoading ? (
          <Skeleton className="h-7 w-48" />
        ) : (
          <div>
            <h1 className="text-xl font-semibold leading-tight">
              {product?.name ?? 'Produto'}
            </h1>
            <p className="text-sm text-muted-foreground">Detalhe de estoque</p>
          </div>
        )}
      </div>

      {overviewLoading ? (
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-1 pt-4">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent className="pb-4">
                <Skeleton className="h-9 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          <KpiCard label="Total físico" value={product?.totalQuantity ?? 0} />
          <KpiCard
            label="Reservado"
            value={product?.totalReserved ?? 0}
            highlight={
              product && product.totalReserved > 0 ? 'warn' : undefined
            }
          />
          <KpiCard
            label="Disponível"
            value={product?.totalAvailable ?? 0}
            highlight={
              !product
                ? undefined
                : product.totalAvailable === 0
                  ? 'danger'
                  : product.totalAvailable <= LOW_STOCK_THRESHOLD
                    ? 'warn'
                    : 'ok'
            }
          />
        </div>
      )}

      <Tabs defaultValue="variants">
        <TabsList>
          <TabsTrigger value="variants">Variantes</TabsTrigger>
          <TabsTrigger value="movements">Movimentações</TabsTrigger>
        </TabsList>

        <TabsContent value="variants" className="mt-4">
          {overviewLoading ? (
            <Card>
              <div className="divide-y">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 px-4 py-3">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-12" />
                    <Skeleton className="ml-auto h-4 w-10" />
                    <Skeleton className="h-4 w-10" />
                    <Skeleton className="h-4 w-10" />
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-8 w-20 rounded-md" />
                  </div>
                ))}
              </div>
            </Card>
          ) : !product || product.variants.length === 0 ? (
            <EmptyState
              title="Sem variantes"
              description="Este produto não tem variantes de estoque cadastradas."
            />
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cor</TableHead>
                    <TableHead>Tamanho</TableHead>
                    <TableHead className="text-right">Qtd</TableHead>
                    <TableHead className="text-right">Reservado</TableHead>
                    <TableHead className="text-right">Disponível</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {product.variants.map((v) => (
                    <VariantRow
                      key={`${v.sizeLabel}-${v.colorName ?? 'nc'}`}
                      variant={v}
                      productId={product.productId}
                      productName={product.name}
                      onAdjust={setTarget}
                    />
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="movements" className="mt-4">
          {movLoading ? (
            <Card>
              <div className="divide-y">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 px-4 py-3">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="ml-auto h-4 w-12" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                ))}
              </div>
            </Card>
          ) : !movements || movements.items.length === 0 ? (
            <EmptyState
              title="Sem movimentações"
              description="Nenhuma movimentação registrada para este produto."
            />
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Variante</TableHead>
                    <TableHead className="text-right">Delta</TableHead>
                    <TableHead>Motivo / Pedido</TableHead>
                    <TableHead>Autor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movements.items.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {new Date(m.createdAt).toLocaleString('pt-BR', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </TableCell>
                      <TableCell className="text-sm">
                        {MOVEMENT_KIND_LABELS[m.kind] ?? m.kind}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {m.sizeLabel}
                        {m.colorName ? ` · ${m.colorName}` : ''}
                      </TableCell>
                      <TableCell
                        className={cn(
                          'text-right tabular-nums text-sm font-medium',
                          m.delta > 0 ? 'text-emerald-600' : 'text-destructive',
                        )}
                      >
                        {m.delta > 0 ? `+${m.delta}` : m.delta}
                      </TableCell>
                      <TableCell className="max-w-xs text-xs text-muted-foreground">
                        {m.reason ??
                          (m.orderId
                            ? `Pedido #${m.orderId.slice(0, 8)}`
                            : '—')}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {m.author?.name ?? '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {movements.meta.totalPages > 1 && (
                <div className="flex items-center justify-between border-t px-4 py-3">
                  <p className="text-xs text-muted-foreground">
                    {movements.meta.total} registros
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={movPage <= 1}
                      onClick={() => setMovPage((p) => p - 1)}
                    >
                      Anterior
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={movPage >= movements.meta.totalPages}
                      onClick={() => setMovPage((p) => p + 1)}
                    >
                      Próximo
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {product && (
        <StockAdjustModal
          open={!!target}
          onClose={() => setTarget(null)}
          target={target}
        />
      )}
    </div>
  );
}
