import type { OrderStatus } from '@/types/admin';

/**
 * Rótulos legíveis (pt-BR) de cada status de pedido.
 */
export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_WHATSAPP: 'Aguardando WhatsApp',
  CONFIRMED: 'Confirmado',
  PROCESSING: 'Em preparo',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado',
};

/**
 * Classes de cor do badge de status (pílula), com variantes para tema escuro.
 */
export const STATUS_BADGE: Record<OrderStatus, string> = {
  PENDING_WHATSAPP:
    'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  CONFIRMED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  PROCESSING:
    'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  SHIPPED:
    'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  DELIVERED:
    'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  CANCELLED: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

/**
 * Cor sólida do acento da coluna (ponto/topo), legível sobre fundo escuro.
 */
export const STATUS_DOT: Record<OrderStatus, string> = {
  PENDING_WHATSAPP: 'bg-amber-400',
  CONFIRMED: 'bg-blue-400',
  PROCESSING: 'bg-purple-400',
  SHIPPED: 'bg-indigo-400',
  DELIVERED: 'bg-emerald-400',
  CANCELLED: 'bg-red-400',
};

/**
 * Ordem das colunas do Kanban (pipeline completo, incluindo cancelados).
 */
export const KANBAN_COLUMNS: OrderStatus[] = [
  'PENDING_WHATSAPP',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

/**
 * Fluxo linear até a entrega (exclui o estado de cancelamento).
 *
 * Usado pelas ações rápidas de avançar/retroceder etapa nos cartões.
 */
export const DELIVERY_FLOW: OrderStatus[] = [
  'PENDING_WHATSAPP',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
];

/**
 * Retorna o próximo status no fluxo de entrega, ou `null` no fim/fora do fluxo.
 *
 * @param status - Status atual.
 * @returns Próximo status ou `null`.
 */
export function nextStatus(status: OrderStatus): OrderStatus | null {
  const index = DELIVERY_FLOW.indexOf(status);
  if (index === -1 || index === DELIVERY_FLOW.length - 1) return null;
  return DELIVERY_FLOW[index + 1];
}

/**
 * Retorna o status anterior no fluxo de entrega, ou `null` no início/fora dele.
 *
 * @param status - Status atual.
 * @returns Status anterior ou `null`.
 */
export function prevStatus(status: OrderStatus): OrderStatus | null {
  const index = DELIVERY_FLOW.indexOf(status);
  if (index <= 0) return null;
  return DELIVERY_FLOW[index - 1];
}
