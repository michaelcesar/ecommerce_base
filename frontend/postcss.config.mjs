/**
 * Configuração do PostCSS.
 *
 * O TailwindCSS v4 é integrado via plugin dedicado `@tailwindcss/postcss`, que
 * processa as diretivas `@import "tailwindcss"` e `@theme` do design system.
 */
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};

export default config;
