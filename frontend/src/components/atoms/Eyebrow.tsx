import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

/**
 * Rótulo curto em caixa alta, espaçado, posicionado acima de títulos de seção.
 *
 * Reforça a hierarquia visual premium sem competir com o título principal.
 *
 * @param props.children - Texto do rótulo.
 * @param props.className - Classes adicionais.
 */
export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={cn('app-eyebrow', className)}>{children}</span>;
}
