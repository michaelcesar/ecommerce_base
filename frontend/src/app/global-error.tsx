'use client';

import { Button } from '@/components/ui/button';

/**
 * Boundary de erro global — captura falhas no root layout.
 *
 * Deve incluir `<html>` e `<body>` pois substitui o root layout inteiro.
 * Caminho de último recurso; erros de rotas específicas são tratados pelos
 * `error.tsx` dos grupos de rota.
 *
 * @param props.error - Erro capturado pelo React.
 * @param props.reset - Tenta re-renderizar o segmento com falha.
 */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="pt-BR">
      <body className="flex min-h-screen items-center justify-center bg-white p-6 font-sans antialiased">
        <div className="max-w-sm text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Erro inesperado
          </p>
          <h1 className="mt-4 text-2xl font-semibold text-foreground">
            Algo deu errado
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Ocorreu um erro ao carregar a aplicação. Tente recarregar a página.
          </p>
          <Button onClick={reset} className="mt-6">
            Tentar novamente
          </Button>
        </div>
      </body>
    </html>
  );
}
