'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

/**
 * Curva de easing premium compartilhada pelas animações de entrada.
 */
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Propriedades do componente {@link Reveal}.
 */
interface RevealProps {
  /** Conteúdo a revelar. */
  children: ReactNode;
  /** Classes do wrapper. */
  className?: string;
  /** Atraso da animação, em segundos (útil para escalonar itens). */
  delay?: number;
  /** Deslocamento vertical inicial, em pixels (padrão: 24). */
  y?: number;
  /** Duração da animação, em segundos (padrão: 0.6). */
  duration?: number;
  /** Se verdadeiro, anima apenas na primeira vez que entra na viewport. */
  once?: boolean;
}

/**
 * Revela o conteúdo com um fade + deslize sutil quando ele entra na viewport.
 *
 * Primitivo de animação padrão da vitrine: aplica entrada escalonável via
 * `delay`, respeita `prefers-reduced-motion` (renderizando estático) e dispara
 * com base no scroll através de `whileInView`. Use-o para revelar seções,
 * títulos, banners e blocos de conteúdo de forma consistente.
 *
 * @param props - Conteúdo, classes e parâmetros de tempo/deslocamento.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  duration = 0.6,
  once = true,
}: RevealProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '0px 0px -10% 0px' }}
      transition={{ duration, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
