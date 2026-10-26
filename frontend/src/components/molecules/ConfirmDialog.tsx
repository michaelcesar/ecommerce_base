'use client';

import { createContext, useCallback, useContext, useState } from 'react';
import type { ReactNode } from 'react';

import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/ui/button';

/** Opções aceitas ao abrir uma confirmação. */
export interface ConfirmOptions {
  /** Cabeçalho do modal. */
  title: string;
  /** Texto descritivo (suporta destacar o nome do item via interpolação). */
  description?: string;
  /** Rótulo do botão principal. Padrão: "Confirmar". */
  confirmLabel?: string;
  /** Rótulo do botão de cancelar. Padrão: "Cancelar". */
  cancelLabel?: string;
  /** Variante do botão principal — usar "destructive" em remoções. */
  tone?: 'default' | 'destructive';
}

interface PendingConfirm {
  options: ConfirmOptions;
  resolve: (ok: boolean) => void;
}

const ConfirmContext = createContext<
  ((options: ConfirmOptions) => Promise<boolean>) | null
>(null);

/**
 * Provedor do modal global de confirmação.
 *
 * Substitui `window.confirm` em todo o app por um modal padronizado
 * (sobreposto pelo {@link Modal} acessível). O hook {@link useConfirm} retorna
 * uma função que abre o modal e resolve uma `Promise<boolean>` indicando se o
 * usuário confirmou.
 */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingConfirm | null>(null);

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        setPending({ options, resolve });
      }),
    [],
  );

  const handleResolve = (ok: boolean) => {
    pending?.resolve(ok);
    setPending(null);
  };

  const options = pending?.options;
  const tone = options?.tone ?? 'destructive';

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        open={Boolean(pending)}
        onClose={() => handleResolve(false)}
        title={options?.title ?? ''}
        className="max-w-md"
      >
        <div className="space-y-5">
          {options?.description ? (
            <p className="text-sm text-muted-foreground">
              {options.description}
            </p>
          ) : null}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleResolve(false)}
            >
              {options?.cancelLabel ?? 'Cancelar'}
            </Button>
            <Button
              type="button"
              variant={tone === 'destructive' ? 'destructive' : 'default'}
              onClick={() => handleResolve(true)}
            >
              {options?.confirmLabel ?? 'Confirmar'}
            </Button>
          </div>
        </div>
      </Modal>
    </ConfirmContext.Provider>
  );
}

/**
 * Acessa o modal global de confirmação.
 *
 * @returns Função que abre o modal e resolve com `true` (confirmou) ou `false`
 *          (cancelou/fechou).
 *
 * @example
 * const confirm = useConfirm();
 * if (await confirm({ title: 'Remover produto?', tone: 'destructive' })) {
 *   remove.mutate(id);
 * }
 */
export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error('useConfirm deve ser usado dentro de <ConfirmProvider>.');
  }
  return ctx;
}
