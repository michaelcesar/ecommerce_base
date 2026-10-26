import type { PageFooterGroup } from '@/types/admin';

/**
 * Rótulos (pt-BR) de cada coluna do rodapé que agrupa páginas institucionais.
 */
export const PAGE_FOOTER_GROUP_LABEL: Record<PageFooterGroup, string> = {
  INSTITUTIONAL: 'Institucional',
  HELP: 'Ajuda',
  CONTACT: 'Contato',
  ABOUT: 'Sobre nós',
};

/**
 * Ordem de exibição das colunas dinâmicas do rodapé, compartilhada entre a
 * vitrine (renderização) e o CMS (seletor de destino da página).
 */
export const PAGE_FOOTER_GROUPS: PageFooterGroup[] = [
  'INSTITUTIONAL',
  'HELP',
  'CONTACT',
  'ABOUT',
];
