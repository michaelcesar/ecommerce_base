'use client';

import Link from 'next/link';

import { Button } from '@/components/ui/button';

/**
 * Boundary de erro da vitrine pública.
 *
 * Renderizado dentro do layout da vitrine (com Header e Footer), então o
 * usuário mantém o contexto visual mesmo em caso de erro. Exibe mensagem
 * amigável e ações de recuperação.
 *
 * @param props.reset - Tenta re-renderizar o segmento com falha.
 */
export default function StoreError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Erro
      </p>
      <h1 className="mt-4 text-2xl font-semibold">Algo deu errado</h1>
      <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
        Não conseguimos carregar esta página. Tente novamente ou volte para a
        página inicial.
      </p>
      <div className="mt-8 flex gap-3">
        <Button variant="outline" onClick={reset}>
          Tentar novamente
        </Button>
        <Button asChild>
          <Link href="/">Página inicial</Link>
        </Button>
      </div>
    </div>
  );
}
