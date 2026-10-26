import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { ordersAdminApi } from '@/services/admin.service';
import type {
  AdminOrder,
  OrderStatus,
  UpdateOrderPayload,
} from '@/types/admin';
import type { Paginated } from '@/types/api';
import { apiErrorMessage } from '@/lib/utils';

type OrderListParams = { page?: number; limit?: number; status?: OrderStatus };

const KEYS = {
  all: ['admin-orders'] as const,
  list: (params?: OrderListParams) => ['admin-orders', 'list', params] as const,
  board: ['admin-orders', 'board'] as const,
  detail: (id: string) => ['admin-orders', 'detail', id] as const,
};

/**
 * Lista todos os pedidos com paginação e filtro de status opcional.
 *
 * @param params - Filtros de página, limite e status.
 */
export function useAdminOrders(params?: OrderListParams) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: () => ordersAdminApi.list(params),
  });
}

/**
 * Carrega todos os pedidos (sem filtro) para o quadro Kanban.
 *
 * Usa uma chave de cache dedicada para não conflitar com a tabela paginada e um
 * `limit` alto, já que o agrupamento por etapa ocorre no cliente. Reavalia
 * periodicamente para refletir pedidos recém-chegados via WhatsApp; o parâmetro
 * `enabled` evita buscar/pollar quando o quadro não está visível.
 *
 * @param enabled - Ativa a consulta (padrão: `true`).
 */
export function useAdminOrdersBoard(enabled = true) {
  return useQuery({
    queryKey: KEYS.board,
    queryFn: () => ordersAdminApi.list({ page: 1, limit: 200 }),
    refetchInterval: enabled ? 60_000 : false,
    enabled,
  });
}

/**
 * Detalha um pedido pelo ID.
 */
export function useAdminOrder(id: string) {
  return useQuery({
    queryKey: KEYS.detail(id),
    queryFn: () => ordersAdminApi.getOne(id),
    enabled: Boolean(id),
  });
}

/**
 * Atualiza status, código de rastreio e observações de um pedido.
 *
 * Aplica atualização otimista ao cache do quadro Kanban ({@link KEYS.board}),
 * de modo que o cartão mude de coluna instantaneamente ao arrastar; em caso de
 * erro, o estado anterior é restaurado. Ao concluir, invalida as consultas de
 * pedidos para sincronizar tabela e quadro com o servidor.
 */
export function useUpdateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOrderPayload }) =>
      ordersAdminApi.update(id, data),
    onMutate: async ({ id, data }) => {
      await qc.cancelQueries({ queryKey: KEYS.board });
      const previous = qc.getQueryData<Paginated<AdminOrder>>(KEYS.board);
      if (previous) {
        qc.setQueryData<Paginated<AdminOrder>>(KEYS.board, {
          ...previous,
          items: previous.items.map((order) =>
            order.id === id ? { ...order, ...data } : order,
          ),
        });
      }
      return { previous };
    },
    onError: (error, _vars, context) => {
      if (context?.previous) qc.setQueryData(KEYS.board, context.previous);
      toast.error(apiErrorMessage(error, 'Erro ao atualizar pedido.'));
    },
    onSuccess: (updated) => {
      void qc.setQueryData(KEYS.detail(updated.id), updated);
      toast.success('Pedido atualizado.');
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: KEYS.all });
    },
  });
}
