'use client';

import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/atoms/Reveal';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { ProductCard } from '@/components/molecules/ProductCard';
import { useTemplate } from '@/contexts/template-context';
import type { Product } from '@/types/catalog';

/**
 * Grade de produtos da home — template-aware.
 *
 * | Template  | Grid             | Gap    | Cabeçalho | Qtd |
 * |-----------|------------------|--------|-----------|-----|
 * | essencial | 2→3→4 colunas    | normal | sim       | 8   |
 * | urban     | 2→3→5 colunas    | 0      | não       | 10  |
 * | sand      | 1→2→3 colunas    | amplo  | sim       | 6   |
 *
 * @param props.products - Lista de produtos (mais novos primeiro).
 * @param props.title - Título da seção (Essencial e Sand).
 * @param props.eyebrow - Eyebrow label.
 * @param props.href - Destino do link "Ver tudo".
 */
export function HomeProductGrid({
  products,
  title = 'Mais vendidos',
  eyebrow = 'Catálogo',
  href = '/produtos',
}: {
  products: Product[];
  title?: string;
  eyebrow?: string;
  href?: string;
}) {
  const { id } = useTemplate();

  if (id === 'urban') {
    const items = products.slice(0, 10);
    return (
      <section className="bg-[#0d0d0d] text-[#f0f0f0]">
        <div className="grid grid-cols-2 border-t border-[#2e2e2e] md:grid-cols-3 lg:grid-cols-5">
          {items.map((product, i) => (
            <div
              key={product.id}
              className="border-b border-r border-[#2e2e2e] last-of-type:border-r-0 [&:nth-child(2n)]:border-r-0 md:[&:nth-child(2n)]:border-r lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(5n)]:border-r-0"
            >
              <ProductCard product={product} index={i} priority={i < 5} />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (id === 'sand') {
    const items = products.slice(0, 6);
    return (
      <section className="bg-background">
        <Container className="py-20 sm:py-28">
          <Reveal>
            <SectionHeader
              eyebrow={eyebrow}
              title={title}
              description="Peças selecionadas pela curadoria — cada uma com propósito."
              action={{ label: 'Ver tudo', href }}
            />
          </Reveal>
          <div className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((product, i) => (
              <ProductCard
                key={product.id}
                product={product}
                index={i}
                priority={i < 3}
              />
            ))}
          </div>
        </Container>
      </section>
    );
  }

  const items = products.slice(0, 8);
  return (
    <section className="bg-background">
      <Container className="py-20 sm:py-28">
        <Reveal>
          <SectionHeader
            eyebrow={eyebrow}
            title={title}
            description="As peças mais escolhidas da temporada."
            action={{ label: 'Ver tudo', href }}
          />
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {items.map((product, i) => (
            <ProductCard
              key={product.id}
              product={product}
              index={i}
              priority={i < 4}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
