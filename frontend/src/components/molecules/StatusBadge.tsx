import { cn } from '@/lib/utils';
import type { OrderStatus } from '@/types/admin';
import type { ProductStatus } from '@/types/catalog';

/**
 * Tipo aceito pelo badge: cobre tanto produto/kit quanto pedido.
 *
 * Não há colisão de strings entre os dois enums, então uma única tabela
 * resolve. Se aparecer colisão no futuro, separe em dois componentes.
 */
export type AnyStatus = ProductStatus | OrderStatus;

/**
 * Mapeamento de cada status para rótulo e cor do indicador.
 *
 * As cores funcionais (verde/âmbar/zinco/azul) são exceções controladas à
 * paleta monocromática, justificadas por comunicarem estado de forma
 * inequívoca.
 */
const STATUS_MAP: Record<AnyStatus, { label: string; dot: string }> = {
  ACTIVE: { label: 'Ativo', dot: 'bg-emerald-500' },
  DRAFT: { label: 'Rascunho', dot: 'bg-amber-500' },
  ARCHIVED: { label: 'Arquivado', dot: 'bg-zinc-500' },
  PENDING_WHATSAPP: { label: 'Aguardando WhatsApp', dot: 'bg-amber-500' },
  CONFIRMED: { label: 'Confirmado', dot: 'bg-sky-500' },
  PROCESSING: { label: 'Em produção', dot: 'bg-violet-500' },
  SHIPPED: { label: 'Enviado', dot: 'bg-cyan-500' },
  DELIVERED: { label: 'Entregue', dot: 'bg-emerald-500' },
  CANCELLED: { label: 'Cancelado', dot: 'bg-destructive' },
};

/**
 * Selo de status (produto, kit ou pedido).
 *
 * Exibe um ponto colorido e o rótulo correspondente. Tipa-se aceitando o
 * union {@link AnyStatus} para reaproveitar em telas administrativas e de
 * cliente sem duplicar o componente.
 *
 * @param props.status - Status a apresentar.
 */
export function StatusBadge({ status }: { status: AnyStatus }) {
  const { label, dot } = STATUS_MAP[status];

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium">
      <span className={cn('size-1.5 rounded-full', dot)} aria-hidden="true" />
      {label}
    </span>
  );
}
