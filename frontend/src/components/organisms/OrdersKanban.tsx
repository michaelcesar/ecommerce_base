'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Package, Truck, User } from 'lucide-react';
import { useMemo, useState, type DragEvent } from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import { useUpdateOrder } from '@/hooks/useAdminOrders';
import {
  KANBAN_COLUMNS,
  STATUS_DOT,
  STATUS_LABEL,
  nextStatus,
  prevStatus,
} from '@/lib/order-status';
import { cn, formatCurrency } from '@/lib/utils';
import type { AdminOrder, OrderStatus } from '@/types/admin';

/**
 * Formata a data de criação do pedido de forma compacta (dd/mm · hh:mm).
 *
 * @param iso - Data ISO do pedido.
 * @returns Texto curto para o cartão.
 */
function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Cartão de pedido do Kanban.
 *
 * Resume o pedido (código, cliente, itens, total e rastreio) e oferece ações
 * rápidas de avançar/retroceder etapa, além de ser arrastável (HTML5 DnD). O
 * clique no corpo abre o detalhe; os botões de etapa funcionam em qualquer
 * dispositivo, complementando o arraste (que é exclusivo de ponteiro).
 *
 * @param props.order - Pedido a exibir.
 * @param props.onOpen - Abre o modal de detalhe.
 * @param props.onMove - Move o pedido para outro status.
 * @param props.onDragStart - Início do arraste (registra o pedido arrastado).
 * @param props.onDragEnd - Fim do arraste.
 */
function OrderCard({
  order,
  onOpen,
  onMove,
  onDragStart,
  onDragEnd,
}: {
  order: AdminOrder;
  onOpen: (order: AdminOrder) => void;
  onMove: (order: AdminOrder, status: OrderStatus) => void;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
}) {
  const previous = prevStatus(order.status);
  const upcoming = nextStatus(order.status);
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  const handleDragStart = (event: DragEvent<HTMLDivElement>) => {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', order.id);
    onDragStart(order.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        draggable
        onDragStart={handleDragStart}
        onDragEnd={onDragEnd}
        className="group cursor-grab rounded-lg border border-border bg-background p-3 shadow-sm transition-shadow hover:shadow-md active:cursor-grabbing"
      >
        <button
          type="button"
          onClick={() => onOpen(order)}
          className="block w-full text-left"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-medium">
              #{order.id.slice(-8).toUpperCase()}
            </span>
            <span className="text-[10px] text-muted-foreground">
              {shortDate(order.createdAt)}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-1.5 text-sm">
            <User
              className="size-3.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="truncate">
              {order.customer ? (
                order.customer.name
              ) : (
                <span className="italic text-muted-foreground">Convidado</span>
              )}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Package className="size-3.5" aria-hidden="true" />
              {itemCount} {itemCount === 1 ? 'item' : 'itens'}
            </span>
            <span className="text-sm font-semibold tabular-nums">
              {formatCurrency(Number(order.total))}
            </span>
          </div>

          {order.trackingCode ? (
            <div className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">
              <Truck className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate font-mono">{order.trackingCode}</span>
            </div>
          ) : null}
        </button>

        <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2">
          <button
            type="button"
            disabled={!previous}
            onClick={() => previous && onMove(order, previous)}
            aria-label={
              previous
                ? `Voltar para ${STATUS_LABEL[previous]}`
                : 'Sem etapa anterior'
            }
            className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronLeft className="size-3.5" aria-hidden="true" />
            Voltar
          </button>
          <button
            type="button"
            disabled={!upcoming}
            onClick={() => upcoming && onMove(order, upcoming)}
            aria-label={
              upcoming
                ? `Avançar para ${STATUS_LABEL[upcoming]}`
                : 'Etapa final'
            }
            className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-30"
          >
            Avançar
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Quadro Kanban de pedidos.
 *
 * Distribui os pedidos em colunas por etapa do fluxo (do "Aguardando WhatsApp"
 * até "Entregue", além de "Cancelado"), permitindo controlar visualmente o
 * progresso até a entrega. Arraste um cartão entre colunas — ou use as ações de
 * avançar/retroceder — para atualizar o status; a escrita é otimista, então o
 * cartão muda de coluna instantaneamente. As colunas rolam horizontalmente em
 * telas estreitas e verticalmente quando acumulam muitos pedidos.
 *
 * @param props.orders - Todos os pedidos a distribuir.
 * @param props.onSelect - Abre o detalhe de um pedido (modal no nível da página).
 */
export function OrdersKanban({
  orders,
  onSelect,
}: {
  orders: AdminOrder[];
  onSelect: (order: AdminOrder) => void;
}) {
  const update = useUpdateOrder();
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<OrderStatus | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<OrderStatus, AdminOrder[]>();
    for (const status of KANBAN_COLUMNS) map.set(status, []);
    for (const order of orders) map.get(order.status)?.push(order);
    return map;
  }, [orders]);

  const move = (order: AdminOrder, status: OrderStatus) => {
    if (order.status === status) return;
    update.mutate({ id: order.id, data: { status } });
  };

  const handleDrop = (status: OrderStatus) => {
    const order = orders.find((o) => o.id === draggedId);
    if (order) move(order, status);
    setDraggedId(null);
    setDragOver(null);
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {KANBAN_COLUMNS.map((status) => {
        const items = grouped.get(status) ?? [];
        const isDropTarget = dragOver === status;

        return (
          <section
            key={status}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
              if (dragOver !== status) setDragOver(status);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                setDragOver((current) => (current === status ? null : current));
              }
            }}
            onDrop={() => handleDrop(status)}
            className={cn(
              'flex w-72 shrink-0 flex-col rounded-xl border bg-surface/50 transition-colors',
              isDropTarget
                ? 'border-foreground/40 bg-muted/40'
                : 'border-border',
            )}
          >
            <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <span
                  className={cn('size-2 rounded-full', STATUS_DOT[status])}
                  aria-hidden="true"
                />
                <h3 className="text-sm font-semibold">
                  {STATUS_LABEL[status]}
                </h3>
              </div>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                {items.length}
              </span>
            </header>

            <div className="flex max-h-[calc(100vh-20rem)] flex-1 flex-col gap-2.5 overflow-y-auto p-2.5">
              <AnimatePresence mode="popLayout" initial={false}>
                {items.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onOpen={onSelect}
                    onMove={move}
                    onDragStart={setDraggedId}
                    onDragEnd={() => {
                      setDraggedId(null);
                      setDragOver(null);
                    }}
                  />
                ))}
              </AnimatePresence>

              {items.length === 0 ? (
                <div
                  className={cn(
                    'flex flex-1 items-center justify-center rounded-lg border border-dashed py-10 text-center text-xs transition-colors',
                    isDropTarget
                      ? 'border-foreground/40 text-foreground'
                      : 'border-border/60 text-muted-foreground/60',
                  )}
                >
                  {isDropTarget ? 'Solte aqui' : 'Sem pedidos'}
                </div>
              ) : null}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/**
 * Skeleton fiel de um cartão do Kanban, espelhando {@link OrderCard}.
 */
function OrderCardSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-background p-3 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-2.5 w-12" />
      </div>
      <Skeleton className="mt-2.5 h-4 w-28" />
      <div className="mt-2.5 flex items-center justify-between">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-4 w-16" />
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2">
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-14" />
      </div>
    </div>
  );
}

/**
 * Skeleton fiel do {@link OrdersKanban}.
 *
 * Reproduz todas as colunas do fluxo (mantendo o ponto de cor e o rótulo reais
 * de cada etapa, que são estáticos), o cabeçalho com a contagem-fantasma e uma
 * distribuição plausível de cartões por coluna — preservando largura, bordas e
 * espaçamentos do quadro real.
 */
export function OrdersKanbanSkeleton() {
  const cardsPerColumn = [3, 2, 2, 1, 1, 0];

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {KANBAN_COLUMNS.map((status, columnIndex) => (
        <section
          key={status}
          className="flex w-72 shrink-0 flex-col rounded-xl border border-border bg-surface/50"
        >
          <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <span
                className={cn('size-2 rounded-full', STATUS_DOT[status])}
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold">{STATUS_LABEL[status]}</h3>
            </div>
            <Skeleton className="h-5 w-6 rounded-full" />
          </header>

          <div className="flex flex-col gap-2.5 p-2.5">
            {Array.from({ length: cardsPerColumn[columnIndex] ?? 1 }).map(
              (_, i) => (
                <OrderCardSkeleton key={i} />
              ),
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
