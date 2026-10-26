'use client';

import { LogOut, Settings } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { Avatar } from '@/components/atoms/Avatar';
import type { AuthUser } from '@/types/auth';

/**
 * Menu do usuário no topo do CMS.
 *
 * Substitui o nome textual por um avatar circular (foto ou iniciais). Ao
 * clicar, abre um menu flutuante com acesso às Configurações e ao logout.
 * Fecha ao clicar fora ou pressionar Escape.
 *
 * @param props.user - Perfil autenticado (nome, e-mail, foto).
 * @param props.onLogout - Encerra a sessão.
 */
export function AdminUserMenu({
  user,
  onLogout,
}: {
  user?: AuthUser;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const name = user?.name ?? '';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={`Conta de ${name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center rounded-full ring-offset-2 ring-offset-background transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Avatar src={user?.avatarUrl} name={name} className="size-9" />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-full z-[var(--app-z-overlay)] mt-2 w-56 overflow-hidden rounded-lg border border-border bg-surface text-surface-foreground shadow-[var(--shadow-lg)]"
        >
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            <Avatar src={user?.avatarUrl} name={name} className="size-9" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user?.email}
              </p>
            </div>
          </div>
          <Link
            href="/admin/configuracoes"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm transition-colors hover:bg-muted"
          >
            <Settings className="size-4" aria-hidden="true" />
            Configurações
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-sm transition-colors hover:bg-muted"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sair
          </button>
        </div>
      ) : null}
    </div>
  );
}
