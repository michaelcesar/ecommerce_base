'use client';

import { useCallback, useState } from 'react';

import { shippingClientApi } from '@/services/shipping.service';
import { apiErrorMessage } from '@/lib/utils';
import type { ShippingQuote } from '@/types/admin';

interface UseShippingQuoteResult {
  /** Resultado da última cotação aceita. */
  quote: ShippingQuote | null;
  loading: boolean;
  /** Mensagem amigável do último erro, ou null. */
  error: string | null;
  /**
   * Dispara o cálculo. Retorna sem efeito se o CEP estiver vazio.
   *
   * @param cep - CEP destino digitado.
   * @param items - Itens da sacola.
   */
  fetchQuote: (
    cep: string,
    items: { productId: string; quantity: number }[],
  ) => Promise<void>;
  /** Limpa o último resultado/erro. */
  reset: () => void;
}

/**
 * Hook de cálculo de frete da vitrine.
 *
 * Encapsula loading/erro e dispensa o `useQuery` (não queremos cache
 * cross-CEP). Erros conhecidos vindos do back (dimensões ausentes, CEP
 * inválido, origem não configurada) chegam em `error` para o front mostrar.
 */
export function useShippingQuote(): UseShippingQuoteResult {
  const [quote, setQuote] = useState<ShippingQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchQuote = useCallback(
    async (cep: string, items: { productId: string; quantity: number }[]) => {
      if (!cep.trim() || items.length === 0) return;
      setLoading(true);
      setError(null);
      try {
        const result = await shippingClientApi.quote(cep, items);
        setQuote(result);
      } catch (e) {
        setError(
          apiErrorMessage(e, 'Não foi possível calcular o frete agora.'),
        );
        setQuote(null);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const reset = useCallback(() => {
    setQuote(null);
    setError(null);
  }, []);

  return { quote, loading, error, fetchQuote, reset };
}
