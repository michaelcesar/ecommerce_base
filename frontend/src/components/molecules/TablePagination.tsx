'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';

/** Tamanho de página padrão das listagens administrativas. */
export const TABLE_PAGE_SIZE = 10;

/**
 * Barra de paginação padrão das tabelas do CMS.
 *
 * Sempre visível (mesmo com 1 página): mantém a altura consistente entre
 * estados e dá ao usuário um sinal explícito de onde está. Os botões são
 * desabilitados quando não há para onde navegar.
 *
 * @param props.page         - Página atual (1-indexada).
 * @param props.totalPages   - Número total de páginas (mínimo 1).
 * @param props.total        - Total de itens — exibido como legenda quando >0.
 * @param props.onPageChange - Callback ao clicar em "Anterior"/"Próxima".
 */
export function TablePagination({
  page,
  totalPages,
  total,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total?: number;
  onPageChange: (next: number) => void;
}) {
  const safeTotalPages = Math.max(1, totalPages);
  const hasPrev = page > 1;
  const hasNext = page < safeTotalPages;

  return (
    <div className="mt-4 flex items-center justify-between gap-3 text-xs text-muted-foreground">
      <span>
        Página {page} de {safeTotalPages}
        {typeof total === 'number'
          ? ` · ${total} ${total === 1 ? 'item' : 'itens'}`
          : ''}
      </span>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={!hasPrev}
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Anterior
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!hasNext}
          onClick={() => onPageChange(Math.min(safeTotalPages, page + 1))}
        >
          Próxima
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

/**
 * Garante o "número mínimo de linhas" em uma tabela, padding com linhas
 * vazias.
 *
 * Usado para que a tabela mantenha a mesma altura entre páginas (sem quebra de
 * layout ao navegar entre uma página cheia e uma página com menos itens).
 *
 * @param current - Quantidade atual de linhas com dados.
 * @param min     - Mínimo desejado de linhas (padrão = TABLE_PAGE_SIZE).
 * @param columns - Número de colunas para o `<td colSpan>` da linha vazia.
 */
export function TableFillerRows({
  current,
  min = TABLE_PAGE_SIZE,
  columns,
}: {
  current: number;
  min?: number;
  columns: number;
}) {
  const missing = Math.max(0, min - current);
  if (missing === 0) return null;
  return (
    <>
      {Array.from({ length: missing }).map((_, i) => (
        <tr key={`filler-${i}`} aria-hidden="true" className="h-12">
          <td colSpan={columns} />
        </tr>
      ))}
    </>
  );
}
