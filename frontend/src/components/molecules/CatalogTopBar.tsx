'use client';

import { LayoutGrid, LayoutList, SlidersHorizontal } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { Category } from '@/types/catalog';

import { CatalogSidebar } from '@/components/organisms/CatalogSidebar';

const SORT_OPTIONS = [
  { value: '', label: 'Relevância' },
  { value: 'newest', label: 'Mais recentes' },
  { value: 'price_asc', label: 'Menor preço' },
  { value: 'price_desc', label: 'Maior preço' },
  { value: 'name_asc', label: 'A–Z' },
] as const;

interface CatalogTopBarProps {
  total: number;
  categories: Category[];
  viewMode?: 'grid' | 'list';
  onViewChange?: (v: 'grid' | 'list') => void;
}

export function CatalogTopBar({
  total,
  categories,
  viewMode = 'grid',
  onViewChange,
}: CatalogTopBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [filterOpen, setFilterOpen] = useState(false);

  const activeSort = searchParams.get('sort') ?? '';

  const setSort = (value: string) => {
    const p = new URLSearchParams(searchParams.toString());
    if (value) {
      p.set('sort', value);
    } else {
      p.delete('sort');
    }
    p.delete('page');
    router.push(`${pathname}?${p.toString()}`);
  };

  return (
    <>
      <div className="flex items-center justify-between border-b border-border pb-4">
        <p className="text-[12px] text-muted-foreground">
          <span className="font-semibold text-foreground">{total}</span>{' '}
          {total === 1 ? 'produto' : 'produtos'}
        </p>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 sm:flex">
            <span className="text-[11px] text-muted-foreground">Ordenar:</span>
            <select
              value={activeSort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded border border-border bg-background py-1 pl-2 pr-7 text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-foreground"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {onViewChange && (
            <div className="flex items-center rounded border border-border">
              <button
                type="button"
                onClick={() => onViewChange('grid')}
                aria-label="Grade"
                className={cn(
                  'p-1.5 text-muted-foreground transition-colors',
                  viewMode === 'grid' && 'bg-muted text-foreground',
                )}
              >
                <LayoutGrid className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onViewChange('list')}
                aria-label="Lista"
                className={cn(
                  'p-1.5 text-muted-foreground transition-colors',
                  viewMode === 'list' && 'bg-muted text-foreground',
                )}
              >
                <LayoutList className="size-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className="flex items-center gap-1.5 rounded border border-border px-2.5 py-1.5 text-[11px] font-medium lg:hidden"
          >
            <SlidersHorizontal className="size-3.5" />
            Filtros
          </button>
        </div>
      </div>

      {filterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setFilterOpen(false)}
          />
          <aside className="relative ml-auto flex h-full w-72 flex-col overflow-y-auto bg-background p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-widest">
                Filtros
              </span>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                ✕
              </button>
            </div>
            <CatalogSidebar categories={categories} />
          </aside>
        </div>
      )}
    </>
  );
}

/**
 * Skeleton fiel da {@link CatalogTopBar}.
 *
 * Mantém a barra divisória inferior (`border-b … pb-4`), com a contagem de
 * produtos à esquerda e os controles de ordenação/filtro à direita, espelhando
 * a visibilidade responsiva (ordenar a partir de `sm`, filtro até `lg`).
 */
export function CatalogTopBarSkeleton() {
  return (
    <div className="flex items-center justify-between border-b border-border pb-4">
      <Skeleton className="h-3.5 w-24" />
      <div className="flex items-center gap-3">
        <Skeleton className="hidden h-8 w-40 rounded sm:block" />
        <Skeleton className="h-8 w-20 rounded lg:hidden" />
      </div>
    </div>
  );
}
