import {
  BarChart3,
  Boxes,
  ClipboardList,
  FileText,
  FolderTree,
  GalleryHorizontalEnd,
  HelpCircle,
  History,
  Images,
  Layers,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Navigation,
  Package,
  Palette,
  Settings2,
  Shirt,
  ShoppingCart,
  Tag,
  Users,
  Webhook,
  type LucideIcon,
} from 'lucide-react';

/** Item de navegação do painel administrativo. */
export interface AdminNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

/** Grupo de itens da sidebar (título + itens). */
export interface AdminNavGroup {
  /** Rótulo exibido acima do grupo (omitido para o grupo de topo). */
  title?: string;
  items: AdminNavItem[];
}

/**
 * Navegação do CMS organizada em grupos semânticos.
 *
 * O primeiro grupo não tem título — contém itens globais (Dashboard,
 * Relatórios). Os demais são seções com cabeçalho visível na sidebar.
 */
export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    items: [
      { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
      { label: 'Relatórios', href: '/admin/relatorios', icon: BarChart3 },
    ],
  },
  {
    title: 'Catálogo',
    items: [
      { label: 'Produtos', href: '/admin/produtos', icon: Boxes },
      { label: 'Kits / Looks', href: '/admin/kits', icon: Package },
      { label: 'Categorias', href: '/admin/categorias', icon: FolderTree },
      { label: 'Coleções', href: '/admin/colecoes', icon: Layers },
      { label: 'Tecidos', href: '/admin/tecidos', icon: Shirt },
      { label: 'Marcas', href: '/admin/marcas', icon: Tag },
    ],
  },
  {
    title: 'Vendas',
    items: [
      { label: 'Pedidos', href: '/admin/pedidos', icon: ShoppingCart },
      { label: 'Clientes', href: '/admin/clientes', icon: Users },
      { label: 'Cupons', href: '/admin/cupons', icon: Tag },
      { label: 'Avaliações', href: '/admin/reviews', icon: MessageSquare },
      { label: 'Estoque', href: '/admin/estoque', icon: ClipboardList },
    ],
  },
  {
    title: 'Loja',
    items: [
      { label: 'Templates', href: '/admin/templates', icon: Palette },
      { label: 'Menu', href: '/admin/menu', icon: Navigation },
      { label: 'Banners', href: '/admin/banners', icon: GalleryHorizontalEnd },
      { label: 'Páginas', href: '/admin/paginas', icon: FileText },
      { label: 'FAQ', href: '/admin/faq', icon: HelpCircle },
      { label: 'Newsletter', href: '/admin/newsletter', icon: Mail },
    ],
  },
  {
    title: 'Sistema',
    items: [
      { label: 'Mídia', href: '/admin/midia', icon: Images },
      { label: 'Webhooks', href: '/admin/webhooks', icon: Webhook },
      { label: 'Auditoria', href: '/admin/auditoria', icon: History },
      { label: 'Configurações', href: '/admin/configuracoes', icon: Settings2 },
    ],
  },
];

/** Lista plana de todos os itens (compatibilidade com código legado). */
export const ADMIN_NAV: AdminNavItem[] = ADMIN_NAV_GROUPS.flatMap(
  (g) => g.items,
);

/**
 * Verifica se um item de navegação está ativo com base no pathname atual.
 *
 * O Dashboard (`/admin`) usa match exato; os demais usam prefixo.
 *
 * @param href - Href do item de menu.
 * @param pathname - Caminho atual da página.
 */
export function isNavItemActive(href: string, pathname: string): boolean {
  if (href === '/admin') return pathname === '/admin';
  return pathname.startsWith(href);
}
