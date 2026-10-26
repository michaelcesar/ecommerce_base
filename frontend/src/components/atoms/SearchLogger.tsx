'use client';

import { useEffect } from 'react';

import { logSearch } from '@/services/search-log.service';

/**
 * Dispara `logSearch(term, resultCount)` no mount.
 *
 * Componente vazio para ser usado dentro de Server Components — onde não
 * podemos chamar uma função client direto. Renderiza `null`.
 */
export function SearchLogger({
  term,
  resultCount,
}: {
  term: string;
  resultCount: number;
}) {
  useEffect(() => {
    if (term) logSearch(term, resultCount);
  }, [term, resultCount]);
  return null;
}
