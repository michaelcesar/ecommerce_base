import Link from 'next/link';

import { cn } from '@/lib/utils';
import type { Category } from '@/types/catalog';

/**
 * Navegação por categorias em formato de "pílulas".
 *
 * Lista as categorias como filtros rápidos da vitrine; a categoria ativa é
 * destacada. Inclui uma opção "Tudo" que limpa o filtro.
 *
 * @param props.categories - Categorias disponíveis.
 * @param props.activeSlug - Slug da categoria atualmente selecionada.
 */
export function CategoryNav({
  categories,
  activeSlug,
}: {
  categories: Category[];
  activeSlug?: string;
}) {
  const pillClass = (active: boolean) =>
    cn(
      'inline-block rounded-full border px-5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition-[background-color,color,border-color] duration-300 ease-[var(--ease-premium)]',
      active
        ? 'border-foreground bg-foreground text-background'
        : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground',
    );

  return (
    <nav aria-label="Filtrar por categoria">
      <ul className="flex flex-wrap gap-2.5">
        <li>
          <Link href="/" className={pillClass(!activeSlug)}>
            Tudo
          </Link>
        </li>
        {categories.map((category) => (
          <li key={category.id}>
            <Link
              href={`/?category=${category.slug}`}
              className={pillClass(activeSlug === category.slug)}
            >
              {category.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
