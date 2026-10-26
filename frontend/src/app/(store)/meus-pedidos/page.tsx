'use client';

import Link from 'next/link';

import { Container } from '@/components/atoms/Container';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { StatusBadge } from '@/components/molecules/StatusBadge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCustomerAuth } from '@/contexts/customer-auth-context';
import { useMyOrders } from '@/hooks/useMyOrders';
import { formatCurrency } from '@/lib/utils';

/**
 * Página "Meus pedidos" do cliente.
 *
 * Mostra a lista de pedidos do cliente autenticado, com status, total e
 * número de itens. Pedidos `SHIPPED`/`DELIVERED` exibem o código de rastreio
 * quando há. Quando não há sessão, oferece login.
 */
export default function MyOrdersPage() {
  const { isLoggedIn, openAuthModal } = useCustomerAuth();
  const { data, isLoading } = useMyOrders();

  return (
    <Container className="py-16 sm:py-24">
      <SectionHeader
        eyebrow="Sua área"
        title="Meus pedidos"
        description="Acompanhe o status dos pedidos que você gerou pelo WhatsApp."
      />

      <div className="mt-12">
        {!isLoggedIn ? (
          <div className="rounded-xl border border-border bg-muted/20 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              Entre para ver os seus pedidos.
            </p>
            <Button className="mt-5" onClick={() => openAuthModal('login')}>
              Entrar
            </Button>
          </div>
        ) : isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-lg" />
            ))}
          </div>
        ) : !data || data.length === 0 ? (
          <div className="rounded-xl border border-border bg-muted/20 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              Você ainda não fez nenhum pedido.
            </p>
            <Button asChild className="mt-5" variant="outline">
              <Link href="/produtos">Explorar o catálogo</Link>
            </Button>
          </div>
        ) : (
          <ul className="space-y-3">
            {data.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/meus-pedidos/${order.id}`}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-background p-5 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-mono text-xs text-muted-foreground">
                      #{order.id.slice(0, 8)}
                    </p>
                    <p className="mt-0.5 text-sm font-medium">
                      {order.items.length} item
                      {order.items.length === 1 ? '' : 's'} ·{' '}
                      {formatCurrency(Number(order.total))}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                    </p>
                    {order.trackingCode && (
                      <p className="mt-1 text-xs">
                        Rastreio:{' '}
                        <span className="font-mono">{order.trackingCode}</span>
                      </p>
                    )}
                  </div>
                  <StatusBadge status={order.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Container>
  );
}
