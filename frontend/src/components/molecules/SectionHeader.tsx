import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { Eyebrow } from '@/components/atoms/Eyebrow';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/**
 * Propriedades do {@link SectionHeader}.
 */
interface SectionHeaderProps {
  /** Rótulo curto acima do título. */
  eyebrow?: string;
  /** Título da seção. */
  title: string;
  /** Texto de apoio opcional, exibido abaixo do título. */
  description?: string;
  /** Link opcional de ação (rótulo + href). */
  action?: { label: string; href: string };
  /** Alinhamento do conteúdo (padrão: `left`). */
  align?: 'left' | 'center';
}

/**
 * Cabeçalho de seção: rótulo, título, descrição e link opcional de ação.
 *
 * Padroniza a abertura das seções da vitrine (Destaques, Coleções, Categorias),
 * mantendo ritmo tipográfico consistente. Suporta alinhamento centralizado para
 * o estilo editorial e um link de ação com seta e sublinhado deslizante.
 *
 * @param props - Rótulo, título, descrição, ação e alinhamento.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
}: SectionHeaderProps) {
  const centered = align === 'center';

  return (
    <div
      className={cn(
        'flex gap-4',
        centered
          ? 'flex-col items-center text-center'
          : 'flex-col items-start sm:flex-row sm:items-end sm:justify-between',
      )}
    >
      <div className={cn(centered && 'max-w-xl')}>
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h2 className="mt-3 text-2xl sm:text-3xl">{title}</h2>
        {description ? (
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>

      {action ? (
        <Link
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em]"
        >
          <span className="app-underline">{action.label}</span>
          <ArrowRight className="size-3.5 transition-transform duration-300 ease-[var(--ease-premium)] group-hover:translate-x-1" />
        </Link>
      ) : null}
    </div>
  );
}

/**
 * Skeleton fiel do {@link SectionHeader}.
 *
 * Reproduz o eyebrow, o título (`mt-3`) e — opcionalmente — o link de ação,
 * respeitando o alinhamento (esquerda/centro), de forma que a abertura de seção
 * não desloque ao carregar.
 *
 * @param props.align - Alinhamento (padrão: `left`).
 * @param props.withAction - Inclui o placeholder do link de ação.
 */
export function SectionHeaderSkeleton({
  align = 'left',
  withAction = false,
}: {
  align?: 'left' | 'center';
  withAction?: boolean;
}) {
  const centered = align === 'center';

  return (
    <div
      className={cn(
        'flex gap-4',
        centered
          ? 'flex-col items-center text-center'
          : 'flex-col items-start sm:flex-row sm:items-end sm:justify-between',
      )}
    >
      <div className={cn(centered && 'flex flex-col items-center')}>
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-3 h-8 w-56" />
      </div>
      {withAction ? <Skeleton className="h-3 w-20" /> : null}
    </div>
  );
}
