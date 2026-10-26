import Link from 'next/link';

import { Button } from '@/components/ui/button';

/**
 * Página 404 global.
 *
 * Apresentação minimalista, no tema padrão da marca, com retorno claro para a
 * vitrine. Aplica-se a qualquer rota não encontrada e às chamadas explícitas de
 * `notFound()` (ex.: produto inexistente).
 */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-5 text-center text-foreground">
      <p className="font-display text-5xl font-bold">404</p>
      <h1 className="text-xl">Página não encontrada</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        O conteúdo que você procura pode ter sido movido ou não existe mais.
      </p>
      <Button asChild>
        <Link href="/">Voltar à vitrine</Link>
      </Button>
    </div>
  );
}
