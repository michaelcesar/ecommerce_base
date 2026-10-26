'use client';

import { AlertCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';

/**
 * Boundary de erro do painel administrativo.
 *
 * Renderizado dentro do AdminShell (com sidebar e navegação), então o
 * administrador não perde o contexto. Mostra o detalhe do erro para
 * diagnóstico rápido e oferece ação de recuperação.
 *
 * @param props.error - Erro capturado pelo React.
 * @param props.reset - Tenta re-renderizar o segmento com falha.
 */
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
        <AlertCircle className="size-6 text-destructive" />
      </div>
      <div>
        <h2 className="text-lg font-semibold">Erro ao carregar</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {error.message || 'Ocorreu um erro inesperado nesta seção.'}
        </p>
        {error.digest && (
          <p className="mt-2 font-mono text-xs text-muted-foreground/60">
            ID: {error.digest}
          </p>
        )}
      </div>
      <Button size="sm" onClick={reset}>
        Tentar novamente
      </Button>
    </div>
  );
}
