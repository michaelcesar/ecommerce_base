'use client';

import { SlidersHorizontal, X } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { Category, Collection } from '@/types/catalog';

interface CatalogSidebarProps {
  categories: Category[];
  collections?: Collection[];
}

const SORT_OPTIONS = [
  { value: '', label: 'Relevância' },
  { value: 'newest', label: 'Mais recentes' },
  { value: 'price_asc', label: 'Menor preço' },
  { value: 'price_desc', label: 'Maior preço' },
  { value: 'name_asc', label: 'A–Z' },
] as const;

const SIZE_OPTIONS = [
  'PP',
  'P',
  'M',
  'G',
  'GG',
  'XGG',
  '36',
  '38',
  '40',
  '42',
  '44',
  '46',
] as const;

function useFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const set = (key: string, value: string | null) => {
    const p = new URLSearchParams(searchParams.toString());
    if (value === null || value === '') {
      p.delete(key);
    } else {
      p.set(key, value);
    }
    p.delete('page');
    const qs = p.toString();
    router.push(`${pathname}${qs ? `?${qs}` : ''}`);
  };

  const toggle = (key: string, value: string) => {
    const current = searchParams.get(key);
    set(key, current === value ? null : value);
  };

  const clearAll = () => {
    router.push(pathname);
  };

  return { set, toggle, clearAll, searchParams };
}

export function CatalogSidebar({
  categories,
  collections = [],
}: CatalogSidebarProps) {
  const { set, toggle, clearAll, searchParams } = useFilters();

  const activeCategory = searchParams.get('category') ?? '';
  const activeCollection = searchParams.get('collection') ?? '';
  const activeSort = searchParams.get('sort') ?? '';
  const activeSizes = searchParams.get('sizes')?.split(',') ?? [];
  const minPrice = searchParams.get('minPrice') ?? '';
  const maxPrice = searchParams.get('maxPrice') ?? '';

  const hasFilters = Boolean(
    activeCategory ||
    activeCollection ||
    activeSort ||
    activeSizes.length ||
    minPrice ||
    maxPrice,
  );

  return (
    <aside className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]">
          <SlidersHorizontal className="size-3.5" />
          Filtros
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="flex items-center gap-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="size-3" />
            Limpar
          </button>
        )}
      </div>

      <FilterSection title="Ordenar por">
        <ul className="space-y-1">
          {SORT_OPTIONS.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                onClick={() => set('sort', opt.value || null)}
                className={cn(
                  'block w-full text-left text-[13px] transition-colors',
                  activeSort === opt.value
                    ? 'font-semibold text-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      </FilterSection>

      {categories.length > 0 && (
        <FilterSection title="Categoria">
          <ul className="space-y-1">
            <li>
              <button
                type="button"
                onClick={() => set('category', null)}
                className={cn(
                  'block w-full text-left text-[13px] transition-colors',
                  !activeCategory
                    ? 'font-semibold text-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                Todos
              </button>
            </li>
            {categories.map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => toggle('category', cat.slug)}
                  className={cn(
                    'flex w-full items-center justify-between text-left text-[13px] transition-colors',
                    activeCategory === cat.slug
                      ? 'font-semibold text-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <span>{cat.name}</span>
                  {cat._count?.products !== undefined && (
                    <span className="text-[11px] text-muted-foreground/60">
                      {cat._count.products}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </FilterSection>
      )}

      {collections.length > 0 && (
        <FilterSection title="Coleção">
          <ul className="space-y-1">
            <li>
              <button
                type="button"
                onClick={() => set('collection', null)}
                className={cn(
                  'block w-full text-left text-[13px] transition-colors',
                  !activeCollection
                    ? 'font-semibold text-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                Todas
              </button>
            </li>
            {collections.map((col) => (
              <li key={col.id}>
                <button
                  type="button"
                  onClick={() => toggle('collection', col.slug)}
                  className={cn(
                    'flex w-full items-center justify-between text-left text-[13px] transition-colors',
                    activeCollection === col.slug
                      ? 'font-semibold text-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <span>{col.name}</span>
                  {col._count?.products !== undefined && (
                    <span className="text-[11px] text-muted-foreground/60">
                      {col._count.products}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </FilterSection>
      )}

      <FilterSection title="Tamanho">
        <div className="flex flex-wrap gap-1.5">
          {SIZE_OPTIONS.map((size) => {
            const isActive = activeSizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                onClick={() => {
                  const next = isActive
                    ? activeSizes.filter((s) => s !== size)
                    : [...activeSizes, size];
                  set('sizes', next.length ? next.join(',') : null);
                }}
                className={cn(
                  'min-w-[36px] rounded border px-2 py-1 text-[11px] font-medium transition-colors',
                  isActive
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground',
                )}
              >
                {size}
              </button>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="Preço (R$)">
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Mín"
            value={minPrice}
            min={0}
            onChange={(e) => set('minPrice', e.target.value || null)}
            className="w-full rounded border border-border bg-background px-2.5 py-1.5 text-[12px] placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground"
          />
          <span className="shrink-0 text-[11px] text-muted-foreground">
            até
          </span>
          <input
            type="number"
            placeholder="Máx"
            value={maxPrice}
            min={0}
            onChange={(e) => set('maxPrice', e.target.value || null)}
            className="w-full rounded border border-border bg-background px-2.5 py-1.5 text-[12px] placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground"
          />
        </div>
      </FilterSection>
    </aside>
  );
}

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
        {title}
      </p>
      {children}
    </div>
  );
}

/**
 * Skeleton fiel da {@link CatalogSidebar}.
 *
 * Reproduz a coluna de filtros: cabeçalho, seções "Ordenar"/"Categoria" (listas
 * de opções), grade de tamanhos (pílulas) e a faixa de preço (dois campos),
 * mantendo o mesmo `space-y` e as mesmas dimensões dos controles reais.
 */
export function CatalogSidebarSkeleton() {
  return (
    <aside className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-3 w-16" />
      </div>

      <div>
        <Skeleton className="mb-3 h-2.5 w-24" />
        <div className="space-y-2.5">
          {[28, 36, 24, 32, 20].map((w, index) => (
            <Skeleton
              key={index}
              className="h-3.5"
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
      </div>

      <div>
        <Skeleton className="mb-3 h-2.5 w-20" />
        <div className="space-y-2.5">
          {[30, 40, 26, 34, 22].map((w, index) => (
            <Skeleton
              key={index}
              className="h-3.5"
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
      </div>

      <div>
        <Skeleton className="mb-3 h-2.5 w-16" />
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-[26px] w-9 rounded" />
          ))}
        </div>
      </div>

      <div>
        <Skeleton className="mb-3 h-2.5 w-20" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-full rounded" />
          <span className="shrink-0 text-[11px] text-muted-foreground">
            até
          </span>
          <Skeleton className="h-8 w-full rounded" />
        </div>
      </div>
    </aside>
  );
}
