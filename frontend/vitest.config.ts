import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig } from 'vitest/config';

/**
 * Configuração do Vitest para os testes do frontend.
 *
 * Usa o plugin React (JSX/Fast Refresh em testes), ambiente `jsdom` para
 * componentes e replica o alias `@ → src` do projeto para que os imports
 * funcionem nas suítes.
 */
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
});
