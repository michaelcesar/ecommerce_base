/**
 * Utilitários de geração e download de CSV no cliente.
 *
 * Mantemos no `lib/` porque é puro (sem dependências de UI/React) e é
 * reutilizado nas várias telas que oferecem "Exportar CSV" (pedidos,
 * produtos, relatórios). Não usa libs externas — só `Blob` + `URL`.
 */

/**
 * Escapa um valor de célula CSV conforme RFC 4180 quando necessário.
 *
 * - `null`/`undefined` → string vazia.
 * - Strings com vírgula, aspas ou quebra de linha entram entre aspas duplas,
 *   com aspas internas dobradas.
 * - Demais valores são convertidos para `String(...)`.
 */
function escapeCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Converte um array de objetos em uma string CSV.
 *
 * @param rows    - Linhas a serializar.
 * @param headers - Pares `{ key, label }` definindo a coluna; o `label` vai
 *                  para a primeira linha. A ordem das chaves é a ordem das
 *                  colunas.
 */
export function toCsv<T>(
  rows: T[],
  headers: { key: keyof T; label: string }[],
): string {
  const headerLine = headers.map((h) => escapeCell(h.label)).join(',');
  const body = rows
    .map((row) => headers.map((h) => escapeCell(row[h.key])).join(','))
    .join('\n');
  return `${headerLine}\n${body}`;
}

/**
 * Dispara o download de um conteúdo CSV no navegador com `filename` sugerido.
 */
export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob([`﻿${content}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
