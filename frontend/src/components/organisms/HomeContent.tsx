'use client';

import { Fragment } from 'react';

import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/atoms/Reveal';
import { Marquee } from '@/components/molecules/Marquee';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import {
  BannerSlider,
  BannerSliderPlaceholder,
} from '@/components/organisms/BannerSlider';
import { BrandStatement } from '@/components/organisms/BrandStatement';
import { CategoryShowcase } from '@/components/organisms/CategoryShowcase';
import {
  CollectionsCarousel,
  type CollectionSlide,
} from '@/components/organisms/CollectionsCarousel';
import { DropSection } from '@/components/organisms/DropSection';
import { EditorialBanner } from '@/components/organisms/EditorialBanner';
import { HomeProductGrid } from '@/components/organisms/HomeProductGrid';
import { Newsletter } from '@/components/organisms/Newsletter';
import { useTemplate } from '@/contexts/template-context';
import { richTextToPlainText } from '@/lib/rich-text';
import type { SectionId } from '@/lib/templates';
import type { Banner } from '@/types/admin';
import type { Category, Collection, Product } from '@/types/catalog';

const BRAND_VALUES = [
  'Minimalista',
  'Premium',
  'Atemporal',
  'Moderno',
  'Essencial',
  'Confiável',
];

export interface HomeContentProps {
  categories: Category[];
  slides: CollectionSlide[];
  editorialCollections: Collection[];
  banners: Banner[];
  latestProducts: Product[];
}

function BannerSliderSection({ banners }: { banners: Banner[] }) {
  return banners.length > 0 ? (
    <BannerSlider banners={banners} />
  ) : (
    <BannerSliderPlaceholder />
  );
}

function MarqueeSection() {
  return (
    <div className="border-y border-border py-5 text-foreground">
      <Marquee items={BRAND_VALUES} />
    </div>
  );
}

function CategoryShowcaseSection({ categories }: { categories: Category[] }) {
  const { id } = useTemplate();

  if (id === 'urban') {
    return (
      <section className="bg-[#0d0d0d] pb-4">
        <div className="px-0">
          <CategoryShowcase categories={categories} />
        </div>
      </section>
    );
  }

  return (
    <Container as="section" className="py-20 sm:py-28">
      <Reveal>
        <SectionHeader
          eyebrow="Categorias"
          title={
            id === 'sand' ? 'Explore por categoria' : 'Compre por categoria'
          }
          description={
            id === 'sand'
              ? 'Cada categoria, uma expressão de estilo.'
              : 'Do básico ao premium — encontre o que procura.'
          }
          action={{ label: 'Ver tudo', href: '/produtos' }}
        />
      </Reveal>
      <div className="mt-12">
        <CategoryShowcase categories={categories} />
      </div>
    </Container>
  );
}

function CollectionsCarouselSection({ slides }: { slides: CollectionSlide[] }) {
  if (!slides.length) return null;
  return (
    <Container as="section" id="destaques" className="pb-20 sm:pb-28">
      <Reveal>
        <SectionHeader
          eyebrow="Catálogo"
          title="Coleções"
          description="Cada coleção, uma curadoria — passe entre elas para ver as peças."
          align="center"
        />
      </Reveal>
      <div className="mt-14">
        <CollectionsCarousel slides={slides} />
      </div>
    </Container>
  );
}

function HomeProductGridSection({ products }: { products: Product[] }) {
  const { id } = useTemplate();
  const configs: Record<
    string,
    { title: string; eyebrow: string; href: string }
  > = {
    urban: {
      title: 'New Arrivals',
      eyebrow: 'Novidades',
      href: '/produtos?sort=newest',
    },
    sand: {
      title: 'Seleção da curadoria',
      eyebrow: 'Curadoria',
      href: '/produtos',
    },
  };
  const { title, eyebrow, href } = configs[id] ?? {
    title: 'Mais vendidos',
    eyebrow: 'Destaques',
    href: '/produtos',
  };
  return (
    <HomeProductGrid
      products={products}
      title={title}
      eyebrow={eyebrow}
      href={href}
    />
  );
}

function EditorialBannersSection({
  editorialCollections,
}: {
  editorialCollections: Collection[];
}) {
  const { id } = useTemplate();
  if (!editorialCollections.length) return null;

  const items =
    id === 'sand' ? editorialCollections.slice(0, 2) : editorialCollections;

  return (
    <section
      aria-label={id === 'essencial' ? 'Todas as coleções' : 'Coleções'}
      className="pb-20 sm:pb-28"
    >
      {id === 'essencial' && (
        <Container className="mb-10">
          <Reveal>
            <SectionHeader
              eyebrow="Acervo"
              title="Todas as coleções"
              description="Curadorias completas — explore o universo da marca."
              align="center"
            />
          </Reveal>
        </Container>
      )}
      <Container className="space-y-10 sm:space-y-12">
        {items.map((collection, index) => (
          <EditorialBanner
            key={collection.id}
            eyebrow={collection.name}
            title={collection.name}
            description={
              collection.description
                ? richTextToPlainText(collection.description)
                : 'Curadoria assinada — peças escolhidas com propósito.'
            }
            cta={{
              label: 'Conhecer a coleção',
              href: `/produtos?collection=${collection.slug}`,
            }}
            imageUrl={collection.bannerUrl as string}
            reverse={index % 2 === 1}
          />
        ))}
      </Container>
    </section>
  );
}

/**
 * Mapa de seções da home.
 *
 * Cada entrada corresponde a um {@link SectionId} e retorna o JSX adequado.
 * Os componentes internos acessam o template via `useTemplate()` para suas
 * variações visuais. Adicionar uma nova seção exige apenas acrescentar uma
 * entrada aqui e referenciar o `SectionId` nas definições de template.
 */
const SECTION_RENDERERS: Record<
  SectionId,
  (data: HomeContentProps) => React.ReactNode
> = {
  drop: (data) => <DropSection products={data.latestProducts} />,
  brandStatement: () => <BrandStatement />,
  bannerSlider: (data) => <BannerSliderSection banners={data.banners} />,
  marquee: () => <MarqueeSection />,
  categoryShowcase: (data) => (
    <CategoryShowcaseSection categories={data.categories} />
  ),
  collectionsCarousel: (data) => (
    <CollectionsCarouselSection slides={data.slides} />
  ),
  homeProductGrid: (data) => (
    <HomeProductGridSection products={data.latestProducts} />
  ),
  editorialBanners: (data) => (
    <EditorialBannersSection editorialCollections={data.editorialCollections} />
  ),
  newsletter: () => <Newsletter />,
};

/**
 * Orquestrador da home — Client Component.
 *
 * Itera sobre `template.sections` e delega cada seção ao renderer registrado
 * em {@link SECTION_RENDERERS}. A composição de seções por template é
 * declarada em `lib/templates.ts`; este componente permanece agnóstico ao
 * ID do template.
 *
 * Para adicionar um novo template, declare suas `sections` em `templates.ts`.
 * Para adicionar uma nova seção, registre-a em `SECTION_RENDERERS` e
 * referencie o `SectionId` nos templates que a usam.
 */
export function HomeContent(props: HomeContentProps) {
  const template = useTemplate();

  return (
    <>
      {template.sections.map((sectionId) => (
        <Fragment key={sectionId}>
          {SECTION_RENDERERS[sectionId]?.(props) ?? null}
        </Fragment>
      ))}
    </>
  );
}
