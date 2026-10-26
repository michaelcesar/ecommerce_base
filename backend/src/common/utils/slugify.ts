/**
 * Converte um texto livre em um slug seguro para URL.
 *
 * Normaliza acentuação (NFD + remoção de diacríticos), força minúsculas, troca
 * qualquer sequência não alfanumérica por hífen e remove hifens das pontas.
 *
 * @param value - Texto de origem (ex.: nome de produto ou categoria).
 * @returns Slug normalizado (ex.: "Produto Exemplo" → "produto-exemplo").
 */
export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
