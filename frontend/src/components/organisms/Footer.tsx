import {
  CreditCard,
  Instagram,
  Lock,
  ShieldCheck,
  Twitter,
  Youtube,
} from 'lucide-react';
import Link from 'next/link';

import { Container } from '@/components/atoms/Container';
import {
  PAGE_FOOTER_GROUP_LABEL,
  PAGE_FOOTER_GROUPS,
} from '@/lib/page-footer-groups';
import { fetchPublishedPages } from '@/services/pages.server';

interface FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

/**
 * Coluna fixa de navegação do catálogo (não editável pelo CMS).
 */
const STORE_COLUMN: FooterColumn = {
  title: 'Loja',
  links: [
    { label: 'Novidades', href: '/produtos?sort=newest' },
    { label: 'Categoria 1', href: '/categoria/categoria-1' },
    { label: 'Categoria 2', href: '/categoria/categoria-2' },
    { label: 'Categoria 3', href: '/categoria/categoria-3' },
    { label: 'Coleções', href: '/produtos' },
  ],
};

/**
 * Redes sociais exibidas no rodapé.
 */
const SOCIAL_LINKS = [
  { label: 'Instagram', href: '#', icon: Instagram },
  { label: 'Twitter', href: '#', icon: Twitter },
  { label: 'YouTube', href: '#', icon: Youtube },
] as const;

/**
 * Selos de confiança exibidos na barra inferior do rodapé.
 */
const TRUST_BADGES = [
  { label: 'Compra segura', icon: ShieldCheck },
  { label: 'Site protegido', icon: Lock },
  { label: 'Cartão · Pix · Boleto', icon: CreditCard },
] as const;

/**
 * Rodapé institucional da vitrine — versão clara e minimalista.
 *
 * Fundo em tom de papel com borda superior sutil, encerrando a página de forma
 * arejada (estilo Hering). Organiza navegação institucional, redes sociais,
 * selos de segurança/pagamento e a linha de copyright. Links usam o sublinhado
 * deslizante padrão do design system.
 *
 * Além da coluna fixa "Loja", monta colunas dinâmicas (Institucional, Ajuda,
 * Legal) a partir das páginas publicadas no CMS, agrupadas por
 * {@link PAGE_FOOTER_GROUPS}; colunas sem páginas são omitidas.
 */
export async function Footer() {
  const year = new Date().getFullYear();
  const pages = await fetchPublishedPages();

  const dynamicColumns: FooterColumn[] = PAGE_FOOTER_GROUPS.map((group) => ({
    title: PAGE_FOOTER_GROUP_LABEL[group],
    links: pages
      .filter((page) => page.footerGroup === group)
      .map((page) => ({ label: page.title, href: `/pages/${page.slug}` })),
  })).filter((column) => column.links.length > 0);

  const columns: FooterColumn[] = [STORE_COLUMN, ...dynamicColumns];

  return (
    <footer className="border-t border-border bg-surface text-foreground">
      <Container className="py-16">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4 lg:grid-cols-6">
          <div className="col-span-2 md:col-span-1">
            <p className="font-display text-base font-semibold uppercase tracking-[0.24em]">
              E-commerce
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Produtos selecionados com acabamento premium. Itens atemporais,
              estética minimalista.
            </p>
            <div className="mt-6 flex items-center gap-5">
              {SOCIAL_LINKS.map((social) => (
                <Link
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="text-muted-foreground transition-colors duration-300 hover:text-foreground"
                >
                  <social.icon className="size-5" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em]">
                {column.title}
              </p>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="app-underline text-sm text-muted-foreground transition-colors duration-300 hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-6 border-t border-border pt-8 md:flex-row md:items-center md:justify-between">
          <p className="text-xs text-muted-foreground">
            © {year} E-commerce. Todos os direitos reservados.
          </p>

          <div className="flex flex-wrap items-center gap-6 text-muted-foreground">
            {TRUST_BADGES.map((badge) => (
              <span
                key={badge.label}
                className="flex items-center gap-2 text-xs"
              >
                <badge.icon className="size-4" aria-hidden="true" />
                {badge.label}
              </span>
            ))}
          </div>
        </div>
      </Container>
    </footer>
  );
}
