'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { ADMIN_NAV_GROUPS, isNavItemActive } from '@/lib/admin-nav';
import { cn } from '@/lib/utils';

/**
 * Navegação lateral do CMS.
 *
 * Renderiza os grupos de {@link ADMIN_NAV_GROUPS} com cabeçalhos de seção.
 * No modo colapsado, exibe apenas ícones; o rótulo fica em `title` para
 * acessibilidade e tooltip nativo.
 *
 * @param props.collapsed - Sidebar retraída — só ícones visíveis.
 * @param props.onNavigate - Callback ao clicar num item (ex.: fechar drawer mobile).
 */
export function AdminSidebar({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegação do painel"
      className="flex flex-1 flex-col overflow-y-auto p-3"
    >
      {ADMIN_NAV_GROUPS.map((group, gi) => (
        <div key={gi} className={cn('flex flex-col gap-0.5', gi > 0 && 'mt-4')}>
          {group.title && !collapsed && (
            <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/60">
              {group.title}
            </p>
          )}
          {group.title && collapsed && (
            <div className="mx-auto mb-1 h-px w-5 bg-border/60" />
          )}

          {group.items.map((item) => {
            const active = isNavItemActive(item.href, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                title={collapsed ? item.label : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                  collapsed && 'justify-center px-0',
                  active
                    ? 'bg-muted font-medium text-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <item.icon className="size-4 shrink-0" aria-hidden="true" />
                {collapsed ? null : (
                  <span className="truncate">{item.label}</span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
