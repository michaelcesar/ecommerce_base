import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/atoms/Reveal';
import { Breadcrumb } from '@/components/molecules/Breadcrumb';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { ProductJsonLd } from '@/components/atoms/ProductJsonLd';
import { ProductGallery } from '@/components/organisms/ProductGallery';
import { ProductGrid } from '@/components/organisms/ProductGrid';
import { ProductReviews } from '@/components/organisms/ProductReviews';
import { ProductSpecs } from '@/components/organisms/ProductSpecs';
import { PurchasePanel } from '@/components/organisms/PurchasePanel';
import { richTextToPlainText } from '@/lib/rich-text';
import { fetchProductBySlug } from '@/services/products.service';

/**
 * Parâmetros de rota da ficha de produto.
 */
interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Gera os metadados dinâmicos da ficha de produto (SEO e Open Graph).
 *
 * Usa o nome e a descrição reais do produto, além da imagem de capa, para uma
 * pré-visualização rica em buscadores e redes sociais. Produtos inexistentes
 * recebem um título neutro.
 *
 * @param props.params - Slug do produto.
 */
export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const detail = await fetchProductBySlug(slug);

  if (!detail) {
    return { title: 'Produto não encontrado' };
  }

  const { product } = detail;
  const cover =
    product.images.find((image) => image.isPrimary) ?? product.images[0];
  const description = richTextToPlainText(product.description);

  return {
    title: product.name,
    description,
    openGraph: {
      title: product.name,
      description,
      images: cover ? [{ url: cover.url }] : undefined,
    },
  };
}

/**
 * Página de detalhe de produto (ficha premium).
 *
 * Server Component que carrega o produto pelo slug e o renderiza em duas
 * colunas (galeria com zoom + painel de compra), seguidas das informações
 * técnicas, da composição e dos produtos relacionados. Produtos inexistentes ou
 * não publicados acionam a página 404.
 *
 * @param props.params - Slug do produto.
 */
export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const detail = await fetchProductBySlug(slug);

  if (!detail) {
    notFound();
  }

  const { product, related } = detail;
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  return (
    <Container className="py-10 sm:py-16">
      <ProductJsonLd
        product={product}
        url={`${site}/produtos/${product.slug}`}
      />
      <Breadcrumb
        items={[
          { label: 'Início', href: '/' },
          {
            label: product.category.name,
            href: `/?category=${product.category.slug}`,
          },
          { label: product.name },
        ]}
      />

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductGallery images={product.images} productName={product.name} />
        <PurchasePanel product={product} />
      </div>

      <Reveal className="mt-16 max-w-3xl" y={20}>
        <ProductSpecs product={product} />
      </Reveal>

      <div className="mt-20">
        <ProductReviews productId={product.id} />
      </div>

      {related.length > 0 ? (
        <section className="mt-24">
          <Reveal>
            <SectionHeader
              eyebrow="Você também pode gostar"
              title="Relacionados"
            />
          </Reveal>
          <div className="mt-10">
            <ProductGrid products={related} priorityCount={0} />
          </div>
        </section>
      ) : null}
    </Container>
  );
}
