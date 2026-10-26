'use client';

import { Component, type ReactNode } from 'react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Captura erros não tratados em render/lifecycle e exibe um fallback.
 *
 * Reset acontece quando o usuário clica "Tentar de novo" — limpa o estado
 * e remonta a árvore. Para erros assíncronos (queries/mutations), o
 * tratamento fica nos hooks via TanStack Query.
 */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error): void {
    if (process.env.NODE_ENV !== 'production') {
      console.error('[ErrorBoundary]', error);
    }
  }

  reset = (): void => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Algo deu errado
          </p>
          <h1 className="mt-3 text-2xl font-semibold">
            Tivemos um soluço por aqui
          </h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Tente recarregar ou voltar para a página inicial. Se persistir,
            entre em contato pelo WhatsApp.
          </p>
          <div className="mt-6 flex gap-3">
            <Button onClick={this.reset}>Tentar de novo</Button>
            <Button variant="outline" asChild>
              <Link href="/">Voltar ao início</Link>
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
