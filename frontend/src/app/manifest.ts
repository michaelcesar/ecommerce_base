import type { MetadataRoute } from 'next';

/**
 * `manifest.json` — PWA installable.
 *
 * Cores e tipografia espelham a identidade da marca (preto + branco). Para
 * push notifications, ainda é preciso adicionar um Service Worker — fora do
 * escopo desta versão.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'E-commerce',
    short_name: 'Ecommerce',
    description: 'Loja online com acabamento premium.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#111111',
    orientation: 'portrait',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
