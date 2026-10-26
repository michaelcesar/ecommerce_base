'use client';

import { useState } from 'react';

import { couponsClientApi } from '@/services/coupons.service';
import type { CouponValidation } from '@/types/admin';

/**
 * Hook para validar um cupom no carrinho e guardar o resultado.
 *
 * O cliente digita o código, clica "Aplicar" e o hook chama
 * `/coupons/validate?code=…&subtotal=…`. O carrinho usa `result?.discount`
 * para abater no total exibido e envia `coupon.code` no checkout.
 */
export function useCoupon() {
  const [result, setResult] = useState<CouponValidation | null>(null);
  const [loading, setLoading] = useState(false);

  const apply = async (code: string, subtotal: number) => {
    if (!code) {
      setResult(null);
      return;
    }
    setLoading(true);
    try {
      const r = await couponsClientApi.validate(code, subtotal);
      setResult(r);
    } catch {
      setResult({
        accepted: false,
        reason: 'Não foi possível validar o cupom agora.',
      });
    } finally {
      setLoading(false);
    }
  };

  const clear = () => setResult(null);

  return { result, loading, apply, clear };
}
