import { apiClient, unwrap } from '@/lib/api-client';
import type { ShippingQuote } from '@/types/admin';

/**
 * Cliente HTTP do cálculo de frete (vitrine).
 *
 * Endpoint público; aceita CEP em formato `00000-000` ou só dígitos.
 */
export const shippingClientApi = {
  quote: (
    destinationCep: string,
    items: { productId: string; quantity: number }[],
  ) =>
    unwrap<ShippingQuote>(
      apiClient.post('/shipping/quote', { destinationCep, items }),
    ),
};
