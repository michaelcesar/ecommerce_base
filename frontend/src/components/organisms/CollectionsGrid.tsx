import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { Reveal } from '@/components/atoms/Reveal';
import { Skeleton } from '@/components/ui/skeleton';
import type { Collection } from '@/types/catalog';

/**
 * Imagem editorial determinística usada quando a coleção ainda não tem banner.
 *
 * @param slug - Slug da coleção.
 */
function collectionImage(slug: string): string {
  return `https://picsum.photos/seed/app-col-${slug}/832/1040`;
}

/**
 * Grade de todas as coleções para a última seção da home.
 *
 * Mostra cada coleção como um tile retrato com imagem, nome e seta para a
 * listagem filtrada `/produtos?collection=<slug>`. Diferentemente da
 * {@link CollectionsCarousel}, esta seção não filtra por "em destaque" — lista
 * tudo.
 *
 * @param props.collections - Coleções carregadas pelo servidor.
 */
export function CollectionsGrid({
  collections,
}: {
  collections: Collection[];
}) {
  if (collections.length === 0) return null;

  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
      {collections.map((collection, index) => (
        <li key={collection.id}>
          <Reveal delay={Math.min(index, 5) * 0.06} y={24}>
            <Link
              href={`/produtos?collection=${collection.slug}`}
              className="group relative block aspect-[832/1040] overflow-hidden bg-muted"
            >
              <Image
                src={collection.bannerUrl || collectionImage(collection.slug)}
                alt={collection.name}
                fill
                sizes="(min-width: 1024px) 22vw, (min-width: 640px) 32vw, 48vw"
                className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-105"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent transition-opacity duration-500 group-hover:from-black/70"
              />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-background sm:p-5">
                <span className="text-sm font-semibold uppercase tracking-[0.14em]">
                  {collection.name}
                </span>
                <ArrowUpRight className="size-5 shrink-0 transition-transform duration-300 ease-[var(--ease-premium)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </Link>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

/**
 * Skeleton fiel à {@link CollectionsGrid}: respeita a mesma matriz responsiva
 * e a proporção retrato dos tiles, evitando deslocamento de layout (CLS).
 *
 * @param props.count - Quantidade de tiles-fantasma (padrão: 8).
 */
export function CollectionsGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="aspect-[832/1040] w-full rounded-none" />
      ))}
    </div>
  );
}
