/**
 * Modelos de domínio do catálogo, espelhando as entidades expostas pela API.
 */

/** Ciclo de vida de publicação de um produto. */
export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'ARCHIVED';

/** Categoria (taxonomia principal). */
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  /** Banner vertical (~4:5) exibido na vitrine de categorias. */
  bannerUrl?: string | null;
  _count?: { products: number };
}

/** Coleção curatorial. */
export interface Collection {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  bannerUrl?: string | null;
  isFeatured: boolean;
  _count?: { products: number };
}

/** Imagem da galeria de um produto ou kit. */
export interface ProductImage {
  id: string;
  url: string;
  alt?: string | null;
  position: number;
  isPrimary: boolean;
}

/** Variação de cor de um produto. */
export interface ProductColor {
  id: string;
  name: string;
  hexCode?: string | null;
  position: number;
}

/** Variante de estoque: combinação tamanho × cor com sua quantidade. */
export interface ProductVariant {
  id: string;
  colorId: string;
  quantity: number;
  color: ProductColor;
}

/** Variação de tamanho com suas variantes de cor (estoque por par). */
export interface ProductSize {
  id: string;
  label: string;
  position: number;
  variants: ProductVariant[];
}

/** Linha da tabela de composição (material e percentual). */
export interface ProductComposition {
  id: string;
  material: string;
  percentage: number;
  position: number;
}

/** Produto com suas relações de apresentação. */
export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  /** Preço de venda atual. */
  price: string;
  /** Preço original riscado (promo). Nulo = sem desconto. */
  compareAtPrice?: string | null;
  status: ProductStatus;
  brand?: string | null;
  tags?: string[];
  fabric?: string | null;
  careInstructions?: string | null;
  technicalInfo?: string | null;
  /** Peso da embalagem (g) — usado para cálculo de frete. */
  weightGrams?: number | null;
  widthCm?: number | null;
  heightCm?: number | null;
  lengthCm?: number | null;
  category: Category;
  images: ProductImage[];
  sizes: ProductSize[];
  colors: ProductColor[];
  composition: ProductComposition[];
  collections: Collection[];
}

/** Item de um kit (produto com quantidade). */
export interface KitItem {
  id: string;
  quantity: number;
  position: number;
  product: Pick<
    Product,
    'id' | 'name' | 'slug' | 'price' | 'compareAtPrice' | 'images'
  >;
}

/** Kit de produtos (look completo). */
export interface Kit {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description?: string | null;
  /** Preço de venda manual. Nulo = soma automática dos produtos. */
  priceOverride?: string | null;
  /** Preço calculado (override ou soma). */
  effectivePrice: number;
  /** Preço original riscado. */
  compareAtPrice?: string | null;
  status: ProductStatus;
  brand?: string | null;
  category?: Category | null;
  images: ProductImage[];
  items: KitItem[];
}

/** Resposta da ficha de produto: o produto e seus relacionados. */
export interface ProductDetail {
  product: Product;
  related: Product[];
}
