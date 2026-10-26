'use client';

import { useCallback, useState } from 'react';

interface ViaCepResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}

export interface CepLookupResult {
  street: string;
  neighborhood: string;
  city: string;
  state: string;
}

/**
 * Consulta o serviço público ViaCEP (https://viacep.com.br) para auto-fill
 * de endereço a partir do CEP.
 *
 * Devolve `null` quando o CEP é inválido ou inexistente (sem lançar) — a UI
 * decide o que mostrar. Sem cache em memória: a consulta é leve e o backend
 * deles já cacheia bem.
 */
export function useViaCep() {
  const [loading, setLoading] = useState(false);

  const lookup = useCallback(
    async (rawCep: string): Promise<CepLookupResult | null> => {
      const digits = rawCep.replace(/\D/g, '');
      if (digits.length !== 8) return null;
      setLoading(true);
      try {
        const response = await fetch(
          `https://viacep.com.br/ws/${digits}/json/`,
        );
        if (!response.ok) return null;
        const data = (await response.json()) as ViaCepResponse;
        if (data.erro) return null;
        return {
          street: data.logradouro,
          neighborhood: data.bairro,
          city: data.localidade,
          state: data.uf,
        };
      } catch {
        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return { lookup, loading };
}
