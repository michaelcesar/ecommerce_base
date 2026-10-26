'use client';

import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

/**
 * Modal acessível para formulários e confirmações do CMS.
 *
 * Renderiza um backdrop e um painel central com `role="dialog"` e
 * `aria-modal`. Fecha ao pressionar Escape ou clicar fora, e bloqueia o scroll
 * do corpo enquanto aberto. Não usa portal explícito para manter a
 * implementação mínima; o `z-index` do design system garante a sobreposição.
 *
 * @param props.open - Visibilidade do modal.
 * @param props.onClose - Notifica o fechamento (Escape, backdrop, botão).
 * @param props.title - Título exibido no cabeçalho.
 * @param props.children - Conteúdo do corpo.
 * @param props.className - Classes do painel (ex.: ajustar a largura máxima).
 */
export function Modal({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[var(--app-z-modal)] flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
        className={cn(
          'w-full max-w-lg rounded-lg border border-border bg-surface text-surface-foreground shadow-[var(--shadow-lg)]',
          className,
        )}
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-lg font-medium">{title}</h2>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}
