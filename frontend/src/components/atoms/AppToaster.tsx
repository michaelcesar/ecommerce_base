'use client';

import { Bell } from 'lucide-react';
import { Toaster } from 'sonner';

/**
 * Toaster global do app (Sonner) com o estilo padrão da aplicação.
 *
 * Layout: ícone de sino (Lucide) à esquerda, rótulo (título) no topo e
 * descrição abaixo. Cores semânticas seguem o tema
 * (border/background/foreground); o `Bell` substitui os SVGs padrão de cada
 * tipo do Sonner.
 */
export function AppToaster() {
  const bell = <Bell className="size-4" aria-hidden="true" />;
  return (
    <Toaster
      position="top-right"
      icons={{
        success: bell,
        error: bell,
        info: bell,
        warning: bell,
        loading: bell,
      }}
      toastOptions={{
        duration: 3500,
        classNames: {
          toast:
            'group toast !items-center !gap-3 !rounded-md !border !border-border !bg-background !text-foreground !shadow-md',
          title: 'text-sm font-medium',
          description: '!text-xs !text-muted-foreground mt-0.5',
          icon: 'shrink-0 text-muted-foreground',
          content: 'flex-1',
        },
      }}
    />
  );
}
