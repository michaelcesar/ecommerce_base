'use client';

import { Bell } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { useAdminNotifications } from '@/hooks/useAdminNotifications';
import { cn } from '@/lib/utils';

/**
 * Sino de notificações administrativas.
 *
 * Mostra um badge com o total e abre um popover com a lista de notificações
 * (pedidos pendentes, reservas a expirar, estoque crítico, reviews a moderar,
 * avisos de chegada). Cada item linka direto para a tela do CMS já filtrada.
 */
export function AdminNotificationBell() {
  const { data } = useAdminNotifications();
  const [open, setOpen] = useState(false);

  const total = (data ?? []).reduce((s, n) => s + n.count, 0);

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Notificações"
        onClick={() => setOpen((v) => !v)}
        className="relative flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Bell className="size-4" aria-hidden="true" />
        {total > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-medium text-destructive-foreground">
            {total > 9 ? '9+' : total}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notificações"
          className="absolute right-0 top-11 z-[var(--app-z-overlay)] w-72 rounded-lg border border-border bg-background shadow-xl"
          onMouseLeave={() => setOpen(false)}
        >
          <div className="border-b border-border px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Atenção
          </div>
          {(data ?? []).length === 0 ? (
            <p className="px-4 py-6 text-sm text-muted-foreground">
              Tudo em dia. Sem pendências agora.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {(data ?? []).map((n) => (
                <li key={n.kind}>
                  <Link
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-muted/60"
                  >
                    <span>{n.label}</span>
                    <span
                      className={cn(
                        'flex min-w-6 items-center justify-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium',
                      )}
                    >
                      {n.count}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
