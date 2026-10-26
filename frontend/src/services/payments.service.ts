import { apiClient, unwrap } from '@/lib/api-client';
import type { PixPayment } from '@/types/admin';

/**
 * Pagamento PIX via Mercado Pago.
 *
 * `availability` é checado no carrinho para decidir se mostra a opção; quando
 * `pix=false`, o front esconde o botão e o cliente segue só pelo WhatsApp.
 */
export const paymentsClientApi = {
  availability: () =>
    unwrap<{ pix: boolean }>(apiClient.get('/payments/availability')),

  createPix: (orderId: string) =>
    unwrap<PixPayment>(apiClient.post(`/payments/pix/${orderId}`)),
};
