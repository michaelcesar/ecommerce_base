'use client';

import { ExternalLink, ShoppingBag, Truck } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { Container } from '@/components/atoms/Container';
import { Price } from '@/components/atoms/Price';
import { EmptyState } from '@/components/molecules/EmptyState';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCustomerAuth } from '@/contexts/customer-auth-context';
import { ordersService, type Order } from '@/services/customer.service';

const STATUS_LABEL: Record<Order['status'], string> = {
  PENDING_WHATSAPP: 'Aguardando confirmação',
  CONFIRMED: 'Confirmado',
  PROCESSING: 'Em preparo',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado',
};

const STATUS_COLOR: Record<Order['status'], string> = {
  PENDING_WHATSAPP: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-purple-100 text-purple-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-700',
};

/**
 * Página de histórico de pedidos do cliente autenticado.
 *
 * Exibe a lista de pedidos com status, itens resumidos e total. Quando o
 * cliente não está autenticado, convida-o a fazer login.
 */
export default function OrdersPage() {
  const { isLoggedIn, openAuthModal } = useCustomerAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) return;
    ordersService
      .listMine()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return (
      <Container className="flex min-h-[50vh] flex-col items-center justify-center gap-6 py-12 text-center sm:py-16">
        <ShoppingBag
          className="size-14 text-muted-foreground/40"
          aria-hidden="true"
        />
        <div>
          <h1 className="text-2xl font-semibold">Meus pedidos</h1>
          <p className="mt-2 text-muted-foreground">
            Faça login para visualizar seu histórico de compras.
          </p>
        </div>
        <Button onClick={() => openAuthModal('login')}>Entrar na conta</Button>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container className="py-12 sm:py-16">
        <Skeleton className="h-9 w-48" />
        <ul className="mt-8 space-y-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <li
              key={index}
              className="space-y-4 rounded-xl border border-border bg-background p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="mt-1.5 h-3 w-24" />
                </div>
                <Skeleton className="h-5 w-24 rounded-full" />
              </div>
              <div className="space-y-2.5">
                {Array.from({ length: 2 }).map((__, row) => (
                  <div key={row} className="flex items-center justify-between">
                    <Skeleton className="h-3.5 w-40" />
                    <Skeleton className="h-3.5 w-16" />
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3">
                <Skeleton className="h-3.5 w-12" />
                <Skeleton className="h-4 w-20" />
              </div>
            </li>
          ))}
        </ul>
      </Container>
    );
  }

  return (
    <Container className="py-12 sm:py-16">
      <SectionHeader
        eyebrow="Sua área"
        title="Meus pedidos"
        description="Acompanhe o histórico e o status das suas compras."
      />

      {orders.length === 0 ? (
        <EmptyState
          title="Nenhum pedido ainda"
          description="Seus pedidos aparecerão aqui após a primeira compra."
          action={
            <Button asChild>
              <Link href="/produtos">Ver produtos</Link>
            </Button>
          }
        />
      ) : (
        <ul className="mt-8 space-y-6">
          {orders.map((order) => (
            <li
              key={order.id}
              className="space-y-4 rounded-xl border border-border bg-background p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-muted-foreground">
                    #{order.id}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <span
                  className={[
                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                    STATUS_COLOR[order.status],
                  ].join(' ')}
                >
                  {STATUS_LABEL[order.status]}
                </span>
              </div>

              <ul className="divide-y divide-border">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <span>
                      {item.productName}{' '}
                      <span className="text-muted-foreground">
                        ({item.sizeLabel})
                      </span>
                      {item.quantity > 1 ? (
                        <span className="text-muted-foreground">
                          {' '}
                          ×{item.quantity}
                        </span>
                      ) : null}
                    </span>
                    <Price
                      value={String(Number(item.unitPrice) * item.quantity)}
                      className="text-sm tabular-nums"
                    />
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between border-t border-border pt-1">
                <span className="text-sm text-muted-foreground">Total</span>
                <Price value={order.total} className="font-semibold" />
              </div>

              {order.trackingCode ? (
                <div className="flex items-center gap-2 border-t border-border pt-1">
                  <Truck
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span className="text-sm text-muted-foreground">
                    Rastreio:
                  </span>
                  <a
                    href={`https://rastreamento.correios.com.br/app/index.php?objetos=${order.trackingCode}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 font-mono text-sm text-foreground hover:underline"
                  >
                    {order.trackingCode}
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
