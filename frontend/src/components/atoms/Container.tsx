import { cn } from '@/lib/utils';
import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';

/**
 * Propriedades do contêiner central.
 */
export interface ContainerProps extends ComponentPropsWithoutRef<'div'> {
  children: ReactNode;
  className?: string;
  /** Elemento HTML semântico a renderizar (padrão: `div`). */
  as?: ElementType;
}

/**
 * Contêiner central de largura máxima com respiro lateral responsivo.
 *
 * Aplica a largura máxima e o padding horizontal do design system, centralizando
 * o conteúdo. O elemento subjacente é configurável para preservar a semântica
 * (ex.: `section`, `header`, `footer`).
 *
 * @param props - Conteúdo, classes adicionais e elemento semântico.
 */
export function Container({
  children,
  className,
  as: Tag = 'div',
  ...rest
}: ContainerProps) {
  return (
    <Tag className={cn('app-container', className)} {...rest}>
      {children}
    </Tag>
  );
}
