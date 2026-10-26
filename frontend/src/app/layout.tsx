import type { Metadata, Viewport } from 'next';
import { Overpass } from 'next/font/google';

import { AppToaster } from '@/components/atoms/AppToaster';
import { QueryProvider } from '@/providers/query-provider';

import './globals.css';

/**
 * Overpass — fonte principal do design system (corpo e display).
 * Geométrica humanista, excelente legibilidade em tamanhos pequenos.
 */
const overpass = Overpass({
  subsets: ['latin'],
  variable: '--font-overpass',
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
});

/**
 * Metadados padrão do site (SEO, Open Graph, Twitter Cards).
 *
 * O `title.template` garante consistência das abas, e a `metadataBase` resolve
 * URLs absolutas para imagens sociais.
 */
export const metadata: Metadata = {
  metadataBase: new URL('https://example.com'),
  title: {
    default: 'E-commerce',
    template: '%s · E-commerce',
  },
  description:
    'Loja online com acabamento premium. Estética minimalista, produtos atemporais.',
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'E-commerce',
    title: 'E-commerce',
    description: 'Loja online com acabamento premium.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'E-commerce',
    description: 'Loja online com acabamento premium.',
  },
};

/**
 * Desliga o zoom-automático do iOS ao focar inputs (permite fontes < 16px
 * sem o zoom incômodo do Safari). Trade-off: sem pinch-zoom na página.
 */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

/**
 * Layout raiz da aplicação.
 *
 * Define o documento HTML, aplica as variáveis de fonte e envolve a árvore com
 * o provedor de dados (TanStack Query). Cabeçalho e rodapé são responsabilidade
 * dos layouts de grupo (vitrine), não do raiz, para permitir telas sem chrome
 * (ex.: login do CMS).
 *
 * @param props.children - Subárvore renderizada pela rota ativa.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${overpass.variable} antialiased`}>
        <QueryProvider>{children}</QueryProvider>
        <AppToaster />
      </body>
    </html>
  );
}
