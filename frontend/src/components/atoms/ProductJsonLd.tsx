import { richTextToPlainText } from '@/lib/rich-text';
import type { Product } from '@/types/catalog';

/**
 * Injeta JSON-LD do tipo `Product` para SEO/rich results.
 *
 * Inclui `name`, `image`, `description`, `sku`, `brand` e `offers` (preço
 * em BRL). Reviews/aggregateRating ficam de fora por enquanto — adicionar
 * quando expusermos os agregados como prop.
 */
export function ProductJsonLd({
  product,
  url,
}: {
  product: Product;
  url: string;
}) {
  const cover =
    product.images.find((image) => image.isPrimary) ?? product.images[0];

  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: richTextToPlainText(product.description),
    sku: product.sku,
    image: cover ? [cover.url] : undefined,
    brand: product.brand
      ? { '@type': 'Brand', name: product.brand }
      : undefined,
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'BRL',
      price: Number(product.price),
      availability:
        product.status === 'ACTIVE'
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

/** JSON-LD do tipo `Organization` para a home. */
export function OrganizationJsonLd({
  name,
  url,
  logoUrl,
}: {
  name: string;
  url: string;
  logoUrl?: string;
}) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name,
    url,
    ...(logoUrl && { logo: logoUrl }),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
