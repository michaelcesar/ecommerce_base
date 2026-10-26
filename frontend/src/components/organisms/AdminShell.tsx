'use client';

import { Menu, PanelLeft, PanelLeftClose, X } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { Logo } from '@/components/atoms/Logo';
import { AdminNotificationBell } from '@/components/organisms/AdminNotificationBell';
import { AdminSidebar } from '@/components/organisms/AdminSidebar';
import { AdminUserMenu } from '@/components/organisms/AdminUserMenu';
import { useMe } from '@/hooks/useMe';
import { authStorage } from '@/lib/auth-storage';
import { cn } from '@/lib/utils';
import { authService } from '@/services/auth.service';

/**
 * Casca (shell) do painel administrativo.
 *
 * Responsável por: (1) proteger o acesso — redireciona ao login na ausência de
 * sessão e enquanto verifica não renderiza conteúdo, evitando "flash"; (2)
 * carregar o perfil do usuário para a barra superior; (3) compor a navegação,
 * que é responsiva: no desktop uma sidebar expansível/retrátil (ícones), no
 * mobile um drawer off-canvas com overlay aberto pelo botão de menu.
 *
 * @param props.children - Conteúdo da página administrativa ativa.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (authStorage.getAccessToken()) {
      setAuthorized(true);
    } else {
      router.replace('/admin/login');
    }
  }, [router]);

  /** Fecha o drawer mobile ao trocar de rota. */
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const { data: user } = useMe();

  const handleLogout = async () => {
    await authService.logout();
    router.replace('/admin/login');
  };

  if (!authorized) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex">
        <aside
          className={cn(
            'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border transition-[width] duration-300 ease-[var(--ease-premium)] md:flex',
            collapsed ? 'w-16' : 'w-60',
          )}
        >
          <div className="flex h-16 items-center gap-2 border-b border-border px-3">
            {collapsed ? null : (
              <div className="min-w-0 flex-1 pl-1">
                <Logo />
              </div>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              aria-label={collapsed ? 'Expandir menu' : 'Retrair menu'}
              className={cn(
                'flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                collapsed && 'mx-auto',
              )}
            >
              {collapsed ? (
                <PanelLeft className="size-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          <AdminSidebar collapsed={collapsed} />
        </aside>

        {mobileOpen ? (
          <div className="fixed inset-0 z-[var(--app-z-modal)] md:hidden">
            <button
              type="button"
              aria-label="Fechar menu"
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
            />
            <aside className="absolute left-0 top-0 flex h-full w-64 flex-col border-r border-border bg-background shadow-[var(--shadow-lg)]">
              <div className="flex h-16 items-center justify-between border-b border-border px-4">
                <Logo />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Fechar menu"
                  className="flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              <AdminSidebar onNavigate={() => setMobileOpen(false)} />
            </aside>
          </div>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-[var(--app-z-header)] flex h-16 items-center justify-between border-b border-border bg-background/80 px-5 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Abrir menu"
                className="flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
              >
                <Menu className="size-5" aria-hidden="true" />
              </button>
              <div className="md:hidden">
                <Logo />
              </div>
            </div>
            <div className="ml-auto flex items-center gap-4">
              <AdminNotificationBell />
              <AdminUserMenu user={user} onLogout={handleLogout} />
            </div>
          </header>

          <main className="flex-1 p-5 sm:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
