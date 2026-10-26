import { apiClient, unwrap } from '@/lib/api-client';
import type { StockAlert } from '@/types/admin';

/**
 * Cadastra um "Avise-me quando voltar" para uma variante esgotada.
 *
 * Endpoint público — não exige autenticação.
 */
export const stockAlertsClientApi = {
  create: (data: {
    email: string;
    productId: string;
    sizeLabel: string;
    colorName?: string;
  }) => unwrap<StockAlert>(apiClient.post('/stock-alerts', data)),
};
