import { apiClient, unwrap } from '@/lib/api-client';
import type { CouponValidation } from '@/types/admin';

/**
 * Valida um cupom contra o subtotal atual da sacola.
 *
 * Retorna `accepted: false` com `reason` quando o cupom for inválido — não
 * lança em rejeição "conhecida"; só joga erro quando o servidor falha.
 *
 * @param code     - Código do cupom digitado pelo cliente.
 * @param subtotal - Subtotal da sacola (R$).
 */
export const couponsClientApi = {
  validate: (code: string, subtotal: number) =>
    unwrap<CouponValidation>(
      apiClient.get('/coupons/validate', { params: { code, subtotal } }),
    ),
};
