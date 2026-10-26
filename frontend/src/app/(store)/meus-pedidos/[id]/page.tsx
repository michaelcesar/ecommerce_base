'use client';

import { ArrowLeft, Truck } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

import { Container } from '@/components/atoms/Container';
import { StatusBadge } from '@/components/molecules/StatusBadge';
import { TrackingTimeline } from '@/components/molecules/TrackingTimeline';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMyOrder } from '@/hooks/useMyOrders';
import { useMyOrderTracking } from '@/hooks/useOrderTracking';
import { formatCurrency } from '@/lib/utils';

/**
 * Página de rastreio/detalhe de um pedido do cliente.
 *
 * Lista itens, status, frete escolhido e linha do tempo de eventos. A
 * timeline atualiza sozinha (refetch a cada 60s) para refletir mudanças
 * vindas do CMS sem o cliente precisar recarregar.
 */
export default function MyOrderPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const order = useMyOrder(id);
  const tracking = useMyOrderTracking(id);

  if (order.isLoading || !order.data) {
    return (
      <Container className="py-16">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="mt-6 h-40 w-full" />
        <Skeleton className="mt-4 h-60 w-full" />
      </Container>
    );
  }

  const o = order.data;
  const ref = `#${o.id.slice(0, 8).toUpperCase()}`;

  return (
    <Container className="py-12 sm:py-16">
      <Link
        href="/meus-pedidos"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Voltar
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-muted-foreground">{ref}</p>
          <h1 className="text-2xl font-semibold tracking-tight">Pedido</h1>
          <p className="text-sm text-muted-foreground">
            {new Date(o.createdAt).toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>
        <StatusBadge status={o.status} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Linha do tempo</CardTitle>
            </CardHeader>
            <CardContent>
              {tracking.isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : (
                <TrackingTimeline events={tracking.data ?? []} />
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Itens</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {o.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3 text-sm"
                  >
                    <span>
                      {item.productName}
                      <span className="text-muted-foreground">
                        {' '}
                        ({item.sizeLabel}
                        {item.colorName ? ` · ${item.colorName}` : ''})
                      </span>
                      {item.quantity > 1 ? (
                        <span className="text-muted-foreground">
                          {' '}
                          ×{item.quantity}
                        </span>
                      ) : null}
                    </span>
                    <span className="tabular-nums">
                      {formatCurrency(Number(item.unitPrice) * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 border-t border-border pt-3 flex items-center justify-between text-sm font-semibold">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatCurrency(Number(o.total))}
                </span>
              </div>
            </CardContent>
          </Card>

          {o.trackingCode && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Truck className="size-4 text-muted-foreground" />
                  Rastreio externo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm font-mono">{o.trackingCode}</p>
                <a
                  href={`https://rastreamento.correios.com.br/app/index.php?objetos=${o.trackingCode}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-sm text-foreground underline-offset-2 hover:underline"
                >
                  Ver no site dos Correios
                </a>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Container>
  );
}
