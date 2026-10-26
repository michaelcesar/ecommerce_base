/**
 * Tipos compartilhados do módulo de produtos.
 *
 * Mantidos fora do `products.service.ts` para que controllers e DTOs possam
 * importar sem criar import circular.
 */

/** Resultado de uma importação CSV. */
export interface ImportProductsResult {
  created: number;
  updated: number;
  skipped: { line: number; reason: string }[];
}
