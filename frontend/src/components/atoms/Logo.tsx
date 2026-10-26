import Link from 'next/link';

import { cn } from '@/lib/utils';

/**
 * Marca tipográfica "E-commerce".
 *
 * Renderiza o nome da marca como um link para a home, com tracking amplo e peso
 * forte que sustentam a identidade premium. Inclui `aria-label` para leitores
 * de tela.
 *
 * @param props.className - Classes adicionais (ex.: ajuste de tamanho).
 */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="E-commerce — início"
      className={cn(
        'font-display text-base font-semibold uppercase tracking-[0.24em] transition-opacity duration-300 hover:opacity-70',
        className,
      )}
    >
      E-commerce
    </Link>
  );
}
