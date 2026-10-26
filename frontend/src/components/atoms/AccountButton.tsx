'use client';

import { LogOut, ShoppingBag, User } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { Avatar } from '@/components/atoms/Avatar';
import { useCustomerAuth } from '@/contexts/customer-auth-context';

/**
 * Botão de conta do cliente no Header.
 *
 * - Sem sessão: abre o modal de login/cadastro.
 * - Com sessão: exibe mini-menu com acesso a pedidos e saída.
 */
export function AccountButton() {
  const { user, isLoggedIn, openAuthModal, logout } = useCustomerAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!isLoggedIn) {
    return (
      <button
        type="button"
        aria-label="Entrar na conta"
        className="text-foreground transition-opacity hover:opacity-60"
        onClick={() => openAuthModal('login')}
      >
        <User className="size-5" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`Conta de ${user?.name}`}
        aria-expanded={menuOpen}
        className="flex rounded-full transition-opacity hover:opacity-80"
        onClick={() => setMenuOpen((v) => !v)}
      >
        <Avatar
          src={user?.avatarUrl}
          name={user?.name ?? ''}
          className="size-8"
        />
      </button>

      {menuOpen ? (
        <>
          <div
            className="fixed inset-0 z-10"
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute right-0 top-10 z-20 min-w-44 rounded-lg border border-border bg-background shadow-lg py-1">
            <p className="px-4 py-2 text-xs text-muted-foreground truncate max-w-44">
              {user?.email}
            </p>
            <hr className="border-border" />
            <Link
              href="/minha-conta/pedidos"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted transition-colors"
            >
              <ShoppingBag className="size-4" aria-hidden="true" />
              Meus pedidos
            </Link>
            <button
              type="button"
              className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-muted transition-colors"
              onClick={async () => {
                setMenuOpen(false);
                await logout();
              }}
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sair
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
