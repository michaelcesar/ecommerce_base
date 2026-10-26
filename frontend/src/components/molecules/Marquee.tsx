import { cn } from '@/lib/utils';

/**
 * Propriedades do {@link Marquee}.
 */
interface MarqueeProps {
  /** Termos exibidos em sequência contínua. */
  items: string[];
  /** Classes adicionais do contêiner externo. */
  className?: string;
}

/**
 * Faixa horizontal em loop infinito (marquee).
 *
 * Exibe os termos em rolagem contínua e suave, pausando ao hover. A sequência é
 * duplicada para garantir um loop sem emendas (a trilha translada -50%). Útil
 * como faixa de valores da marca ou de selos, adicionando movimento sutil sem
 * ruído visual. A animação respeita `prefers-reduced-motion` (ver global.css).
 *
 * @param props - Termos e classes adicionais.
 */
export function Marquee({ items, className }: MarqueeProps) {
  const sequence = [...items, ...items];

  return (
    <div className={cn('app-marquee overflow-hidden', className)}>
      <div className="app-marquee-track" aria-hidden="true">
        {sequence.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="flex items-center text-xs font-medium uppercase tracking-[0.2em]"
          >
            <span className="px-8">{item}</span>
            <span className="size-1 rotate-45 bg-current opacity-40" />
          </span>
        ))}
      </div>
    </div>
  );
}
