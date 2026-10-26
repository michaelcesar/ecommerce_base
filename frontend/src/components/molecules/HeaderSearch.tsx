'use client';

import { Search, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

/**
 * Botão de lupa que expande para um campo de busca no topo da página.
 *
 * Em desktop entra como overlay deslizante; em mobile vira uma faixa
 * sobreposta no topo. Enter submete para `/busca?q=…`. Esc fecha. Foca
 * automaticamente ao abrir.
 */
export function HeaderSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const term = value.trim();
    if (!term) return;
    router.push(`/busca?q=${encodeURIComponent(term)}`);
    setOpen(false);
    setValue('');
  };

  return (
    <>
      <button
        type="button"
        aria-label="Abrir busca"
        onClick={() => setOpen(true)}
        className="rounded-full p-1.5 text-muted-foreground transition-colors hover:text-foreground"
      >
        <Search className="size-4" aria-hidden />
      </button>

      <div
        aria-hidden={!open}
        className={cn(
          'absolute inset-0 z-[60] bg-background/95 backdrop-blur transition-[transform,opacity] duration-300',
          open
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none invisible -translate-y-full opacity-0',
        )}
      >
        <form
          onSubmit={submit}
          className="mx-auto flex h-full max-w-3xl items-center gap-3 px-6"
          role="search"
        >
          <label
            htmlFor="header-search-input"
            className="flex h-10 flex-1 items-center gap-3 rounded-full border border-border bg-background px-5 transition-colors focus-within:border-foreground"
          >
            <Search
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="header-search-input"
              ref={inputRef}
              type="search"
              placeholder="O que está procurando hoje?"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              aria-label="Termo de busca"
            />
          </label>
          <button
            type="button"
            aria-label="Fechar busca"
            onClick={() => setOpen(false)}
            className="rounded-full p-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </>
  );
}
