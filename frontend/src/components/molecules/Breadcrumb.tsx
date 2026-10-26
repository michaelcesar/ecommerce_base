import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/**
 * Um nível da trilha de navegação.
 */
export interface Crumb {
  label: string;
  href?: string;
}

/**
 * Trilha de navegação (breadcrumb) acessível.
 *
 * Renderiza a hierarquia de navegação como uma lista ordenada; o último item
 * representa a página atual (`aria-current`) e não é um link.
 *
 * @param props.items - Níveis da trilha, do mais geral ao atual.
 */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Trilha de navegação">
      <ol className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={item.label} className="flex items-center gap-1">
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={cn(isLast && 'text-foreground')}
                >
                  {item.label}
                </span>
              )}
              {!isLast ? (
                <ChevronRight className="size-3" aria-hidden="true" />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Skeleton fiel do {@link Breadcrumb}.
 *
 * Reproduz a trilha como uma linha de segmentos curtos com a mesma altura de
 * texto (`text-xs`) e o mesmo espaçamento horizontal.
 */
export function BreadcrumbSkeleton() {
  return (
    <div className="flex items-center gap-1.5">
      <Skeleton className="h-3 w-12" />
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-3 w-24" />
    </div>
  );
}
