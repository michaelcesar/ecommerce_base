import Link from 'next/link';

import { RichText } from '@/components/molecules/RichText';
import { Skeleton } from '@/components/ui/skeleton';
import type { Product } from '@/types/catalog';

/**
 * Especificações técnicas, instruções de cuidado e composição do produto.
 *
 * Layout: duas colunas no desktop — esquerda com a tabela de atributos
 * (tecido, coleções, dimensões, SKU), direita com as instruções de cuidado
 * em rich text. A tabela de composição de materiais fica em linha abaixo.
 *
 * @param props.product - Produto cujas especificações serão exibidas.
 */
export function ProductSpecs({ product }: { product: Product }) {
  const dims =
    product.weightGrams ||
    product.widthCm ||
    product.heightCm ||
    product.lengthCm
      ? [
          product.widthCm && `${product.widthCm} cm (larg.)`,
          product.heightCm && `${product.heightCm} cm (alt.)`,
          product.lengthCm && `${product.lengthCm} cm (prof.)`,
          product.weightGrams && `${product.weightGrams} g`,
        ]
          .filter(Boolean)
          .join(' × ')
      : null;

  const specs = [
    { label: 'Tecido', value: product.fabric },
    { label: 'SKU', value: product.sku },
    { label: 'Embalagem', value: dims },
  ].filter((s): s is { label: string; value: string } => Boolean(s.value));

  const hasCollections = product.collections && product.collections.length > 0;
  const hasCare = Boolean(product.careInstructions);
  const hasTechnicalInfo = Boolean(product.technicalInfo);
  const hasComposition = product.composition.length > 0;
  const hasSpecs = specs.length > 0 || hasCollections;

  if (!hasSpecs && !hasCare && !hasTechnicalInfo && !hasComposition)
    return null;

  return (
    <section className="border-t border-border pt-10 space-y-10">
      <h2 className="text-xl font-semibold">Informações técnicas</h2>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {(hasSpecs || hasComposition || hasTechnicalInfo) && (
          <div className="space-y-6">
            {hasSpecs && (
              <div>
                <h3 className="mb-4 text-xs font-semibold uppercase tracking-[var(--app-tracking-wide)] text-muted-foreground">
                  Sobre o produto
                </h3>
                <dl className="space-y-3">
                  {specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex justify-between gap-4 border-b border-border pb-3"
                    >
                      <dt className="app-rich-text--xs text-muted-foreground">
                        {spec.label}
                      </dt>
                      <dd className="text-right text-xs font-medium">
                        {spec.value}
                      </dd>
                    </div>
                  ))}

                  {hasCollections && (
                    <div className="flex justify-between gap-4 border-b border-border pb-3">
                      <dt className="app-rich-text--xs text-muted-foreground">
                        Coleções
                      </dt>
                      <dd className="flex flex-wrap justify-end gap-x-3 gap-y-1 text-right text-xs font-medium">
                        {product.collections.map((col) => (
                          <Link
                            key={col.id}
                            href={`/colecoes/${col.slug}`}
                            className="underline-offset-2 hover:underline"
                          >
                            {col.name}
                          </Link>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            )}

            {hasComposition && (
              <div>
                <h3 className="mb-4 text-xs font-semibold uppercase tracking-[var(--app-tracking-wide)] text-muted-foreground">
                  Composição
                </h3>
                <table className="w-full text-xs">
                  <tbody>
                    {product.composition.map((row) => (
                      <tr key={row.id} className="border-b border-border">
                        <td className="py-2 text-muted-foreground">
                          {row.material}
                        </td>
                        <td className="py-2 text-right font-medium tabular-nums">
                          {row.percentage}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {hasTechnicalInfo && (
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-[var(--app-tracking-wide)] text-muted-foreground">
                  Mais sobre o produto
                </h3>
                <RichText
                  html={product.technicalInfo!}
                  className="app-rich-text--xs text-muted-foreground"
                />
              </div>
            )}
          </div>
        )}

        {hasCare && (
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[var(--app-tracking-wide)] text-muted-foreground">
              Instruções de cuidado
            </h3>
            <RichText
              html={product.careInstructions!}
              className="app-rich-text--xs text-muted-foreground"
            />
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Skeleton fiel do {@link ProductSpecs} — mesma grid de duas colunas.
 */
export function ProductSpecsSkeleton() {
  return (
    <section className="border-t border-border pt-10 space-y-10">
      <Skeleton className="h-6 w-56" />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div className="space-y-3">
          <Skeleton className="h-3 w-24 mb-4" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex justify-between gap-4 border-b border-border pb-3"
            >
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-3.5 w-28" />
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <Skeleton className="h-3 w-32 mb-4" />
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-5/6" />
          <Skeleton className="h-3.5 w-4/6" />
        </div>
      </div>
    </section>
  );
}
