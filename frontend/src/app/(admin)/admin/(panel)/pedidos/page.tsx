'use client';

import { Filter, KanbanSquare, Package, Table2, Truck } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from '@/components/ui/table';
import { OrderDetailModal } from '@/components/organisms/OrderDetailModal';
import {
  OrdersKanban,
  OrdersKanbanSkeleton,
} from '@/components/organisms/OrdersKanban';
import { useAdminOrders, useAdminOrdersBoard } from '@/hooks/useAdminOrders';
import { STATUS_BADGE, STATUS_LABEL } from '@/lib/order-status';
import { cn, formatCurrency } from '@/lib/utils';
import type { AdminOrder, OrderStatus } from '@/types/admin';

/**
 * Visualizações disponíveis na gestão de pedidos.
 */
type OrdersView = 'kanban' | 'table';

/**
 * Opções de filtro por status (apenas na visão de tabela).
 */
const STATUS_FILTER_OPTIONS: { label: string; value: string }[] = [
  { label: 'Todos', value: '' },
  ...(Object.entries(STATUS_LABEL) as [OrderStatus, string][]).map(
    ([value, label]) => ({
      label,
      value,
    }),
  ),
];

/**
 * Alternador de visualização (Kanban / Tabela).
 *
 * @param props.view - Visualização ativa.
 * @param props.onChange - Callback de troca de visualização.
 */
function ViewToggle({
  view,
  onChange,
}: {
  view: OrdersView;
  onChange: (view: OrdersView) => void;
}) {
  const options: {
    value: OrdersView;
    label: string;
    icon: typeof KanbanSquare;
  }[] = [
    { value: 'kanban', label: 'Kanban', icon: KanbanSquare },
    { value: 'table', label: 'Tabela', icon: Table2 },
  ];

  return (
    <div className="inline-flex items-center rounded-md border border-border p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={view === option.value}
          className={cn(
            'flex items-center gap-1.5 rounded-[3px] px-3 py-1.5 text-xs font-medium transition-colors duration-200',
            view === option.value
              ? 'bg-foreground text-background'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <option.icon className="size-3.5" aria-hidden="true" />
          {option.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Página de gestão de pedidos do CMS.
 *
 * Oferece duas visualizações sincronizadas: um quadro Kanban para controlar o
 * progresso de cada pedido por etapa (do recebimento até a entrega), com
 * arraste entre colunas; e uma tabela paginada com filtro por status. Ambas
 * compartilham o mesmo modal de detalhe/edição. A alteração de status é
 * otimista e reflete imediatamente nas duas visões.
 */
export default function PedidosPage() {
  const [view, setView] = useState<OrdersView>('kanban');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | undefined>();
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [page, setPage] = useState(1);

  const board = useAdminOrdersBoard(view === 'kanban');
  const table = useAdminOrders({ page, limit: 20, status: statusFilter });

  const tableOrders = table.data?.items ?? [];
  const meta = table.data?.meta;
  const boardOrders = board.data?.items ?? [];

  return (
    <div>
      <AdminPageHeader
        title="Pedidos"
        description="Acompanhe e gerencie cada pedido recebido via WhatsApp até a entrega."
        action={<ViewToggle view={view} onChange={setView} />}
      />

      {view === 'kanban' ? (
        board.isLoading ? (
          <OrdersKanbanSkeleton />
        ) : (
          <OrdersKanban orders={boardOrders} onSelect={setSelectedOrder} />
        )
      ) : (
        <>
          <div className="mb-4 flex items-center gap-3">
            <Filter
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <div className="flex flex-wrap gap-2">
              {STATUS_FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setStatusFilter(
                      opt.value ? (opt.value as OrderStatus) : undefined,
                    );
                    setPage(1);
                  }}
                  className={cn(
                    'rounded-full border px-3 py-1 text-xs transition-colors',
                    (opt.value === '' && !statusFilter) ||
                      opt.value === statusFilter
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border text-muted-foreground hover:border-foreground',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {table.isLoading ? (
            <TableSkeleton
              columns={[
                { header: 'Pedido', cell: 'text', width: 'w-20' },
                { header: 'Cliente', cell: 'text', width: 'w-32' },
                { header: 'Data', cell: 'text', width: 'w-24' },
                { header: 'Total', cell: 'price' },
                { header: 'Status', cell: 'badge' },
                { header: 'Rastreio', cell: 'text', width: 'w-24' },
              ]}
            />
          ) : tableOrders.length === 0 ? (
            <Card className="flex flex-col items-center gap-3 py-16 text-center">
              <Package
                className="size-12 text-muted-foreground/40"
                aria-hidden="true"
              />
              <p className="text-sm text-muted-foreground">
                Nenhum pedido encontrado.
              </p>
            </Card>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pedido</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Rastreio</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tableOrders.map((order) => (
                    <TableRow
                      key={order.id}
                      className="cursor-pointer transition-colors hover:bg-muted/40"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <TableCell>
                        <span className="font-mono text-xs">
                          #{order.id.slice(-8).toUpperCase()}
                        </span>
                      </TableCell>
                      <TableCell>
                        {order.customer ? (
                          <div>
                            <p className="text-sm font-medium">
                              {order.customer.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {order.customer.email}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs italic text-muted-foreground">
                            Convidado
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {formatCurrency(Number(order.total))}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium',
                            STATUS_BADGE[order.status],
                          )}
                        >
                          {STATUS_LABEL[order.status]}
                        </span>
                      </TableCell>
                      <TableCell>
                        {order.trackingCode ? (
                          <div className="flex items-center gap-1">
                            <Truck
                              className="size-3.5 text-muted-foreground"
                              aria-hidden="true"
                            />
                            <span className="font-mono text-xs">
                              {order.trackingCode}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            —
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {meta && meta.totalPages > 1 ? (
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {meta.total} pedido{meta.total !== 1 ? 's' : ''}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!meta.hasPreviousPage}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      Anterior
                    </Button>
                    <span className="flex items-center px-2 text-muted-foreground">
                      {page} / {meta.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!meta.hasNextPage}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Próxima
                    </Button>
                  </div>
                </div>
              ) : null}
            </>
          )}
        </>
      )}

      {selectedOrder ? (
        <OrderDetailModal
          order={selectedOrder}
          open={Boolean(selectedOrder)}
          onClose={() => setSelectedOrder(null)}
        />
      ) : null}
    </div>
  );
}
