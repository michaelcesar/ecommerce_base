/**
 * Acesso centralizado às variáveis públicas de ambiente do frontend.
 *
 * Concentra a leitura de `process.env` em um único ponto tipado, evitando o uso
 * espalhado de strings e provendo um valor padrão sensato para desenvolvimento.
 */
export const env = {
  /**
   * URL da API para chamadas do browser (Client Components).
   * Sempre relativa ao host do usuário final.
   */
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333/api',

  /**
   * URL da API para chamadas internas do servidor (Server Components).
   * Em Docker, aponta diretamente para o container da API pelo nome do serviço.
   * Em dev local, coincide com `apiUrl`.
   */
  apiInternalUrl:
    process.env.API_INTERNAL_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    'http://localhost:3333/api',
} as const;
