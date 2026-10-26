'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/utils';

interface PaginationMeta {
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface Props {
  meta: PaginationMeta;
  searchParams: Record<string, string | undefined>;
}

function buildHref(
  pathname: string,
  params: Record<string, string | undefined>,
  page: number,
): string {
  const p = new URLSearchParams();
  Object.entries({ ...params, page: String(page) }).forEach(([k, v]) => {
    if ((v && v !== '' && v !== '1') || k !== 'page') {
      if (v) p.set(k, v);
    }
  });
  if (page === 1) p.delete('page');
  const qs = p.toString();
  return `${pathname}${qs ? `?${qs}` : ''}`;
}

export function CatalogPagination({ meta, searchParams }: Props) {
  const pathname = usePathname();
  const { page, totalPages, hasNextPage, hasPreviousPage } = meta;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2,
  );

  const withEllipsis: (number | '…')[] = [];
  pages.forEach((p, i) => {
    if (i > 0 && p - (pages[i - 1] as number) > 1) withEllipsis.push('…');
    withEllipsis.push(p);
  });

  return (
    <nav
      aria-label="Paginação"
      className="flex items-center justify-center gap-1"
    >
      <Link
        href={buildHref(pathname, searchParams, page - 1)}
        aria-label="Anterior"
        aria-disabled={!hasPreviousPage}
        className={cn(
          'flex size-8 items-center justify-center rounded border text-muted-foreground transition-colors hover:text-foreground',
          !hasPreviousPage && 'pointer-events-none opacity-40',
        )}
      >
        <ChevronLeft className="size-4" />
      </Link>

      {withEllipsis.map((p, i) =>
        p === '…' ? (
          <span
            key={`ell-${i}`}
            className="px-1 text-[13px] text-muted-foreground"
          >
            …
          </span>
        ) : (
          <Link
            key={p}
            href={buildHref(pathname, searchParams, p)}
            className={cn(
              'flex h-8 min-w-[2rem] items-center justify-center rounded border px-2 text-[13px] font-medium transition-colors',
              p === page
                ? 'border-foreground bg-foreground text-background'
                : 'border-border text-muted-foreground hover:text-foreground',
            )}
          >
            {p}
          </Link>
        ),
      )}

      <Link
        href={buildHref(pathname, searchParams, page + 1)}
        aria-label="Próxima"
        aria-disabled={!hasNextPage}
        className={cn(
          'flex size-8 items-center justify-center rounded border text-muted-foreground transition-colors hover:text-foreground',
          !hasNextPage && 'pointer-events-none opacity-40',
        )}
      >
        <ChevronRight className="size-4" />
      </Link>
    </nav>
  );
}
