/**
 * Definição dos templates visuais da vitrine.
 *
 * Cada template combina tokens de cor (CSS custom properties), variantes de
 * layout nos componentes principais e a composição de seções da home. O
 * template ativo é persistido em `settings` com a chave
 * {@link TEMPLATE_SETTING_KEY} e distribuído via `TemplateContext`.
 *
 * Para adicionar um novo template:
 * 1. Acrescente uma entrada em {@link STORE_TEMPLATES} com `id`, `layout`,
 *    `sections` e `cssVars`.
 * 2. Se o template usar seções já existentes com variantes de layout já
 *    suportadas, nenhuma outra mudança é necessária.
 * 3. Seções exclusivas (como `DropSection` para Contraste) exigem novo componente
 *    em `organisms/` e uma entrada em `SECTION_RENDERERS` em `HomeContent.tsx`.
 */

/** Variantes estruturais de layout por componente. */
export interface TemplateLayout {
  /** Layout da seção hero da home. */
  hero: 'split' | 'fullscreen' | 'centered';
  /** Estilo dos cards de produto. */
  productCard: 'portrait' | 'overlay' | 'square';
  /** Estilo do cabeçalho. */
  header: 'minimal' | 'bold' | 'elegant';
  /** Layout da vitrine de categorias. */
  categoryShowcase: 'carousel' | 'grid';
}

/**
 * Identificadores das seções disponíveis na home.
 *
 * Cada template declara quais seções usa e em que ordem via `sections`.
 * Os componentes são registrados em `SECTION_RENDERERS` no `HomeContent`.
 */
export type SectionId =
  | 'drop'
  | 'brandStatement'
  | 'bannerSlider'
  | 'marquee'
  | 'categoryShowcase'
  | 'collectionsCarousel'
  | 'homeProductGrid'
  | 'editorialBanners'
  | 'newsletter';

export interface StoreTemplate {
  id: string;
  name: string;
  tagline: string;
  layout: TemplateLayout;
  /** Seções da home em ordem de exibição. */
  sections: SectionId[];
  /** Overrides de CSS custom properties aplicados em `:root`. */
  cssVars: Record<string, string>;
  /** Metadados visuais para o seletor do CMS. */
  previewAccent: string;
  previewBg: string;
  previewFg: string;
}

export const TEMPLATE_SETTING_KEY = 'store_template';

export const STORE_TEMPLATES: StoreTemplate[] = [
  {
    id: 'essencial',
    name: 'Essencial',
    tagline: 'Minimalismo editorial. Branco, preto e silêncio.',
    previewAccent: '#1a1a1a',
    previewBg: '#ffffff',
    previewFg: '#1a1a1a',
    layout: {
      hero: 'split',
      productCard: 'portrait',
      header: 'minimal',
      categoryShowcase: 'carousel',
    },
    sections: [
      'bannerSlider',
      'marquee',
      'categoryShowcase',
      'collectionsCarousel',
      'homeProductGrid',
      'editorialBanners',
      'newsletter',
    ],
    cssVars: {},
  },
  {
    id: 'urban',
    name: 'Contraste',
    tagline: 'Fundo escuro, contraste máximo.',
    previewAccent: '#e0e0e0',
    previewBg: '#0d0d0d',
    previewFg: '#f0f0f0',
    layout: {
      hero: 'fullscreen',
      productCard: 'overlay',
      header: 'bold',
      categoryShowcase: 'carousel',
    },
    sections: ['drop', 'categoryShowcase', 'homeProductGrid', 'newsletter'],
    cssVars: {
      '--color-background': '#0d0d0d',
      '--color-foreground': '#f0f0f0',
      '--color-primary': '#f0f0f0',
      '--color-primary-foreground': '#0d0d0d',
      '--color-paper': '#161616',
      '--color-surface': '#1c1c1c',
      '--color-muted': '#262626',
      '--color-muted-foreground': '#888888',
      '--color-border': '#303030',
      '--color-accent': '#e0e0e0',
      '--color-accent-foreground': '#0d0d0d',
      '--color-ring': '#f0f0f0',
      '--radius': '0rem',
    },
  },
  {
    id: 'sand',
    name: 'Sand',
    tagline: 'Luxo discreto. Areia, caramelo e leveza.',
    previewAccent: '#6b4f3a',
    previewBg: '#faf7f2',
    previewFg: '#1e1510',
    layout: {
      hero: 'centered',
      productCard: 'square',
      header: 'elegant',
      categoryShowcase: 'grid',
    },
    sections: [
      'brandStatement',
      'categoryShowcase',
      'homeProductGrid',
      'editorialBanners',
      'newsletter',
    ],
    cssVars: {
      '--color-background': '#faf7f2',
      '--color-foreground': '#1e1510',
      '--color-primary': '#2d1e14',
      '--color-primary-foreground': '#faf7f2',
      '--color-paper': '#f3ede2',
      '--color-surface': '#ede6d8',
      '--color-muted': '#e5ddd0',
      '--color-muted-foreground': '#7a6958',
      '--color-border': '#d4c9b8',
      '--color-accent': '#6b4f3a',
      '--color-accent-foreground': '#faf7f2',
      '--color-ring': '#2d1e14',
      '--radius': '0.5rem',
    },
  },
];

/**
 * Retorna o template pelo ID, com fallback para o primeiro (Essencial).
 *
 * @param id - ID do template armazenado nas settings.
 */
export function getTemplate(id: string | null | undefined): StoreTemplate {
  return STORE_TEMPLATES.find((t) => t.id === id) ?? STORE_TEMPLATES[0];
}

/**
 * Gera a string CSS com overrides de `:root` para o template.
 *
 * Retorna string vazia quando não há overrides (template Essencial).
 *
 * @param template - Template a serializar.
 */
export function buildTemplateStyle(template: StoreTemplate): string {
  const entries = Object.entries(template.cssVars);
  if (entries.length === 0) return '';
  const vars = entries.map(([k, v]) => `${k}:${v}`).join(';');
  return `:root{${vars}}`;
}
