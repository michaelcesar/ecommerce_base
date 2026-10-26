import type { ProductStatus } from '@/types/catalog';

/**
 * Tipos específicos do CMS: payloads de escrita e estruturas do painel.
 */

/** Objeto da biblioteca de mídia retornado pela API. */
export interface MediaObject {
  key: string;
  url: string;
  size: number;
  lastModified: string;
}

/** Resultado de um upload (chave + URL pública). */
export interface UploadedObject {
  key: string;
  url: string;
}

/** Banner promocional. */
export interface Banner {
  id: string;
  title?: string | null;
  subtitle?: string | null;
  imageUrl: string;
  tabletImageUrl?: string | null;
  mobileImageUrl?: string | null;
  linkUrl?: string | null;
  position: number;
  isActive: boolean;
}

/** Entrada de tamanho ao criar/editar produto (apenas o rótulo). */
export interface ProductSizeInput {
  label: string;
}

/** Entrada de uma variante de estoque (tamanho × cor) com quantidade. */
export interface ProductVariantInput {
  sizeLabel: string;
  colorName: string;
  quantity: number;
}

/** Entrada de composição (material × percentual). */
export interface ProductCompositionInput {
  material: string;
  percentage: number;
}

/** Cor de um produto. */
export interface ProductColorInput {
  name: string;
  hexCode?: string;
  position?: number;
}

/** Payload de criação/atualização de produto. */
export interface ProductInput {
  name: string;
  slug?: string;
  sku: string;
  description: string;
  price: number;
  /** Peso em gramas (para cálculo de frete). */
  weightGrams?: number | null;
  /** Largura da embalagem em cm. */
  widthCm?: number | null;
  /** Altura da embalagem em cm. */
  heightCm?: number | null;
  /** Comprimento da embalagem em cm. */
  lengthCm?: number | null;
  compareAtPrice?: number | null;
  brand?: string;
  tags?: string[];
  status?: ProductStatus;
  categoryId: string;
  fabric?: string;
  careInstructions?: string;
  technicalInfo?: string;
  colors?: ProductColorInput[];
  sizes?: ProductSizeInput[];
  variants?: ProductVariantInput[];
  composition?: ProductCompositionInput[];
  collectionIds?: string[];
}

/** Item de kit no payload de criação. */
export interface KitItemInput {
  productId: string;
  quantity: number;
  position?: number;
}

/** Payload de criação/atualização de kit. */
export interface KitInput {
  name: string;
  slug?: string;
  sku: string;
  description?: string;
  priceOverride?: number | null;
  compareAtPrice?: number | null;
  brand?: string;
  status?: ProductStatus;
  categoryId?: string;
  items?: KitItemInput[];
}

/** Kit resumido para listagem admin. */
export interface AdminKit {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description?: string | null;
  priceOverride?: string | null;
  compareAtPrice?: string | null;
  effectivePrice: number;
  status: ProductStatus;
  brand?: string | null;
  category?: { id: string; name: string } | null;
  images: { id: string; url: string; isPrimary: boolean }[];
  items: {
    id: string;
    quantity: number;
    product: { id: string; name: string; price: string };
  }[];
  createdAt: string;
  updatedAt: string;
}

/** Payload de criação/atualização de categoria. */
export interface CategoryInput {
  name: string;
  slug?: string;
  description?: string;
  bannerUrl?: string;
}

/** Payload de criação/atualização de coleção. */
export interface CollectionInput {
  name: string;
  slug?: string;
  description?: string;
  bannerUrl?: string;
  isFeatured?: boolean;
}

/** Payload de criação/atualização de banner. */
export interface BannerInput {
  title?: string;
  subtitle?: string;
  imageUrl: string;
  tabletImageUrl?: string;
  mobileImageUrl?: string;
  linkUrl?: string;
  position?: number;
  isActive?: boolean;
}

/** Tipo de tecido (lookup editável do catálogo). */
export interface Fabric {
  id: string;
  name: string;
  description: string | null;
}

/** Payload de criação/atualização de um tecido. */
export interface FabricInput {
  name: string;
  description?: string;
}

/** Marca cadastrada no CMS. */
export interface Brand {
  id: string;
  name: string;
  description: string | null;
}

/** Payload de criação/atualização de marca. */
export interface BrandInput {
  name: string;
  description?: string;
}

/** Status de um pedido. */
export type OrderStatus =
  | 'PENDING_WHATSAPP'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

/** Item de pedido (snapshot). */
export interface AdminOrderItem {
  id: string;
  productName: string;
  sizeLabel: string;
  quantity: number;
  unitPrice: string;
}

/** Cliente resumido no pedido. */
export interface OrderCustomer {
  id: string;
  name: string;
  email: string;
}

/** Pedido completo para o painel admin. */
export interface AdminOrder {
  id: string;
  status: OrderStatus;
  total: string;
  subtotal?: string | null;
  discount?: string | null;
  trackingCode: string | null;
  notes: string | null;
  shippingCep?: string | null;
  shippingCarrier?: string | null;
  shippingService?: string | null;
  shippingPrice?: string | null;
  shippingDeadline?: number | null;
  shippingAddress?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  customer: OrderCustomer | null;
  items: AdminOrderItem[];
}

/** Payload para atualizar um pedido. */
export interface UpdateOrderPayload {
  status?: OrderStatus;
  trackingCode?: string;
  notes?: string;
}

/** Configuração institucional (chave/valor). */
export interface Setting {
  id: string;
  key: string;
  value: unknown;
}

export interface KpiCard {
  value: number;
  changePercent: number | null;
}

export interface DailyPoint {
  date: string;
  orders: number;
  revenue: number;
}

export interface OrdersByStatus {
  status: OrderStatus;
  count: number;
}

export interface RecentOrderDash {
  id: string;
  customerName: string | null;
  customerEmail: string | null;
  status: OrderStatus;
  total: number;
  itemCount: number;
  createdAt: string;
}

/** Estatísticas consolidadas do painel (e-commerce). */
export interface DashboardStats {
  revenue: {
    total: KpiCard;
    thisMonth: KpiCard;
    averageOrderValue: number;
  };
  orders: {
    total: KpiCard;
    thisMonth: KpiCard;
    pending: number;
    confirmed: number;
  };
  customers: {
    total: KpiCard;
    thisMonth: KpiCard;
  };
  catalog: {
    products: number;
    activeProducts: number;
    lowStockCount: number;
  };
  charts: {
    daily: DailyPoint[];
    ordersByStatus: OrdersByStatus[];
  };
  recentOrders: RecentOrderDash[];
  recentProducts: {
    id: string;
    name: string;
    slug: string;
    price: string;
    status: ProductStatus;
    createdAt: string;
    coverUrl: string | null;
  }[];
}

/** Opção de frete devolvida pelo `POST /shipping/quote`. */
export interface ShippingOption {
  carrier: string;
  service: string;
  price: number;
  deadlineDays: number;
  source: 'melhor-envio' | 'mock';
  notice?: string;
}

/** Resposta do cálculo de frete. */
export interface ShippingQuote {
  originCep: string;
  destinationCep: string;
  options: ShippingOption[];
}

/** Snapshot do frete escolhido a ser enviado na criação do pedido. */
export interface ShippingChoice {
  cep: string;
  carrier: string;
  service: string;
  price: number;
  deadlineDays: number;
}

/** Assinante de newsletter. */
export interface NewsletterSubscriber {
  id: string;
  email: string;
  name: string | null;
  source: string | null;
  isActive: boolean;
  subscribedAt: string;
  unsubscribedAt: string | null;
}

export type OutboundWebhookEvent =
  | 'order_created'
  | 'order_confirmed'
  | 'order_cancelled'
  | 'order_status_changed'
  | 'review_pending'
  | 'stock_low';

/** Webhook de saída configurado pelo admin. */
export interface OutboundWebhook {
  id: string;
  label: string;
  url: string;
  event: OutboundWebhookEvent;
  secret: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Payload para criar/atualizar webhook. */
export interface WebhookInput {
  label: string;
  url: string;
  event: OutboundWebhookEvent;
  secret?: string;
  isActive?: boolean;
}

/** Heatmap geográfico (por UF). */
export interface GeographyReport {
  windowDays: number;
  byState: { state: string; orders: number; revenue: number }[];
}

/** Análise de cesta (pares comprados juntos). */
export interface BasketPair {
  productAId: string;
  productAName: string;
  productBId: string;
  productBName: string;
  coOccurrences: number;
}

/** Top busca sem resultado. */
export interface TopSearch {
  term: string;
  count: number;
}

/** Resultado de import CSV de produtos. */
export interface ImportProductsResult {
  created: number;
  updated: number;
  skipped: { line: number; reason: string }[];
}

/** Evento da linha do tempo de rastreio. */
export interface OrderTrackingEvent {
  id: string;
  orderId: string;
  status: string;
  description: string | null;
  location: string | null;
  isPrimary: boolean;
  occurredAt: string;
  author?: { id: string; name: string } | null;
}

/** Payload para o admin adicionar evento manual. */
export interface CreateTrackingEventInput {
  status: string;
  description?: string;
  location?: string;
  isPrimary?: boolean;
  occurredAt?: string;
}

/** Endereço cadastrado pelo cliente. */
export interface CustomerAddress {
  id: string;
  label: string | null;
  recipient: string;
  zip: string;
  street: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
  isDefault: boolean;
}

/** Payload de criação/atualização de endereço. */
export interface AddressInput {
  label?: string;
  recipient: string;
  zip: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  isDefault?: boolean;
}

/** Coluna do rodapé onde a página publicada é listada na vitrine. */
export type PageFooterGroup = 'INSTITUTIONAL' | 'HELP' | 'CONTACT' | 'ABOUT';

/** Página institucional (conteúdo em HTML de texto rico). */
export interface InstitutionalPage {
  id: string;
  slug: string;
  title: string;
  content: string;
  isPublished: boolean;
  position: number;
  footerGroup: PageFooterGroup;
  createdAt: string;
  updatedAt: string;
}

/** Payload create/update página. */
export interface PageInput {
  slug: string;
  title: string;
  content: string;
  isPublished?: boolean;
  position?: number;
  footerGroup?: PageFooterGroup;
}

/** Item de FAQ. */
export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string | null;
  position: number;
  isActive: boolean;
}

/** Payload create/update FAQ. */
export interface FaqInput {
  question: string;
  answer: string;
  category?: string;
  position?: number;
  isActive?: boolean;
}

/** Referência mínima de categoria/coleção usada nos selects do menu. */
export interface NavRef {
  id: string;
  name: string;
  slug: string;
}

/** Coleção em destaque no mega menu (inclui banner). */
export interface NavFeaturedCollection {
  id: string;
  name: string;
  slug: string;
  bannerUrl: string | null;
  href: string;
}

/** Subitem de menu retornado pela API. */
export interface NavChild {
  id: string;
  label: string;
  href: string;
  position: number;
  categoryId: string | null;
  collectionId: string | null;
}

/** Item de menu de topo retornado pela API pública (/nav). */
export interface NavItemPublic {
  id: string;
  label: string;
  href: string;
  position: number;
  featuredCollections: NavFeaturedCollection[];
  children: NavChild[];
}

/** Item de menu completo retornado pelo endpoint admin (/nav/admin). */
export interface NavItemAdmin {
  id: string;
  label: string;
  href: string | null;
  position: number;
  parentId: string | null;
  categoryId: string | null;
  collectionId: string | null;
  featuredCollection1Id: string | null;
  featuredCollection2Id: string | null;
  category: NavRef | null;
  collection: NavRef | null;
  featuredCollection1: NavFeaturedCollection | null;
  featuredCollection2: NavFeaturedCollection | null;
  children: NavItemAdmin[];
  createdAt: string;
  updatedAt: string;
}

/** Payload para criar/editar item de menu. */
export interface NavItemInput {
  label: string;
  href?: string;
  position?: number;
  parentId?: string;
  categoryId?: string;
  collectionId?: string;
  featuredCollection1Id?: string;
  featuredCollection2Id?: string;
}

/** Registro de audit log. */
export interface AuditLog {
  id: string;
  authorId: string | null;
  action: string;
  entity: string | null;
  entityId: string | null;
  data: unknown;
  ip: string | null;
  userAgent: string | null;
  createdAt: string;
  author?: { id: string; name: string; email: string } | null;
}

/** Payload de setup do 2FA. */
export interface TwoFactorSetup {
  secret: string;
  otpauthUri: string;
  qrCodeDataUrl: string;
}

/** Resposta da criação de PIX. */
export interface PixPayment {
  id: string;
  qrCodeBase64: string;
  copyPaste: string;
  expiresAt: string;
  amount: number;
}

export type CouponType = 'PERCENT' | 'FIXED';
export type CouponStatus = 'ACTIVE' | 'ARCHIVED';

/** Cupom de desconto (CMS). */
export interface Coupon {
  id: string;
  code: string;
  description: string | null;
  type: CouponType;
  value: string;
  minOrderTotal: string | null;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  status: CouponStatus;
  createdAt: string;
  updatedAt: string;
}

/** Payload para criar/atualizar um cupom. */
export interface CouponInput {
  code: string;
  description?: string;
  type: CouponType;
  value: number;
  minOrderTotal?: number;
  maxUses?: number;
  expiresAt?: string | null;
  status?: CouponStatus;
}

/** Resposta da validação pública de cupom no carrinho. */
export interface CouponValidation {
  accepted: boolean;
  reason?: string;
  coupon?: Coupon;
  discount?: number;
  total?: number;
}

export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

/** Avaliação de produto. */
export interface Review {
  id: string;
  productId: string;
  customerId: string | null;
  rating: number;
  body: string;
  authorName: string;
  status: ReviewStatus;
  createdAt: string;
  product?: { id: string; name: string; slug: string };
}

/** Resumo agregado de avaliações de um produto. */
export interface ReviewSummary {
  total: number;
  average: number;
  buckets: Record<1 | 2 | 3 | 4 | 5, number>;
}

/** Payload para criar uma avaliação na vitrine. */
export interface ReviewInput {
  productId: string;
  rating: number;
  body: string;
  authorName: string;
}

/** Resumo de cliente (CMS). */
export interface CustomerSummary {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  tags: string[];
  createdAt: string;
  ordersCount: number;
  lifetimeValue: number;
  averageTicket: number;
  lastOrderAt: string | null;
}

/** Nota interna de cliente. */
export interface CustomerNote {
  id: string;
  body: string;
  createdAt: string;
  author: { id: string; name: string } | null;
}

/** Cliente com detalhes (pedidos + notas) para a tela do CMS. */
export interface CustomerDetail extends CustomerSummary {
  orders: AdminOrder[];
  notes: CustomerNote[];
}

export type StockMovementKind =
  | 'ADJUSTMENT_IN'
  | 'ADJUSTMENT_OUT'
  | 'ORDER_RESERVED'
  | 'ORDER_RELEASED'
  | 'ORDER_DEDUCTED'
  | 'ORDER_RETURNED';

/** Auditoria de estoque. */
export interface StockMovement {
  id: string;
  productId: string;
  sizeLabel: string;
  colorName: string | null;
  kind: StockMovementKind;
  delta: number;
  reason: string | null;
  orderId: string | null;
  authorId: string | null;
  createdAt: string;
  product?: { id: string; name: string; slug: string };
  author?: { id: string; name: string } | null;
  order?: { id: string; status: OrderStatus } | null;
}

/** Estoque de uma variante individual (retornado pelo overview). */
export interface VariantStock {
  sizeLabel: string;
  colorName: string | null;
  hexCode: string | null;
  quantity: number;
  reserved: number;
  available: number;
}

/** Resumo de estoque de um produto com todas as suas variantes. */
export interface ProductStockOverview {
  productId: string;
  name: string;
  slug: string;
  status: string;
  imageUrl: string | null;
  totalQuantity: number;
  totalReserved: number;
  totalAvailable: number;
  variants: VariantStock[];
}

/** Ajuste manual de estoque (admin). */
export interface StockAdjustmentInput {
  productId: string;
  sizeLabel: string;
  colorName?: string;
  delta: number;
  reason: string;
}

/** Aviso de chegada de um cliente (CMS). */
export interface StockAlert {
  id: string;
  email: string;
  productId: string;
  sizeLabel: string;
  colorName: string | null;
  notifiedAt: string | null;
  createdAt: string;
  product?: { id: string; name: string; slug: string };
}

/** Item do sino de notificações do CMS. */
export interface AdminNotification {
  kind:
    | 'order_pending'
    | 'order_expiring'
    | 'stock_critical'
    | 'review_pending'
    | 'stock_alert_pending';
  label: string;
  count: number;
  href: string;
}

/** Relatório de vendas (KPIs + top). */
export interface SalesReport {
  windowDays: number;
  kpis: {
    ordersTotal: number;
    ordersFulfilled: number;
    ordersCancelled: number;
    revenue: number;
    averageTicket: number;
    whatsappConversion: number;
  };
  countsByStatus: Record<string, number>;
  topByRevenue: { id: string; name: string; revenue: number; units: number }[];
  topByUnits: { id: string; name: string; revenue: number; units: number }[];
  revenueByCategory: {
    categoryId: string;
    categoryName: string;
    revenue: number;
  }[];
}

/** Relatório de estoque (ruptura + slow movers). */
export interface StockReport {
  threshold: number;
  windowDays: number;
  totals: { units: number; reserved: number; stockValue: number };
  lowStock: {
    productId: string;
    productName: string;
    sizeLabel: string;
    colorName: string;
    quantity: number;
    reserved: number;
    available: number;
  }[];
  slowMovers: {
    id: string;
    name: string;
    slug: string;
    createdAt: string;
    price: number;
  }[];
}

/** Relatório de clientes (LTV + recompra). */
export interface CustomersReport {
  windowMonths: number;
  signupsByMonth: { month: string; count: number }[];
  topByLifetimeValue: {
    id: string;
    name: string;
    ltv: number;
    orders: number;
  }[];
  totals: { customers: number; repeatBuyers: number; repeatRate: number };
}
