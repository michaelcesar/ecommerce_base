import { apiClient, unwrap } from '@/lib/api-client';
import type { Paginated } from '@/types/api';
import type { AuthUser } from '@/types/auth';
import type {
  AdminKit,
  AdminNotification,
  AdminOrder,
  Banner,
  BannerInput,
  Brand,
  BrandInput,
  CategoryInput,
  Coupon,
  CouponInput,
  CustomerDetail,
  CustomerSummary,
  CustomersReport,
  Fabric,
  FabricInput,
  CollectionInput,
  DashboardStats,
  KitInput,
  MediaObject,
  ProductInput,
  Review,
  ReviewStatus,
  SalesReport,
  Setting,
  StockAdjustmentInput,
  StockAlert,
  StockMovement,
  StockReport,
  ProductStockOverview,
  UpdateOrderPayload,
  UploadedObject,
} from '@/types/admin';
import type { Category, Collection, Product } from '@/types/catalog';

/**
 * Camada de acesso à API para o CMS (operações autenticadas).
 *
 * Agrupa as chamadas por domínio em objetos coesos, todas passando pelo
 * `apiClient` (que injeta o token e renova a sessão). Respostas são
 * desembrulhadas do envelope `{ data }` por {@link unwrap}.
 */

/** Parâmetros de paginação/busca genéricos das listagens do CMS. */
export interface AdminListParams {
  page?: number;
  limit?: number;
  search?: string;
}

/** Monta o `FormData` de upload de imagens de produto. */
function buildImageFormData(files: File[]): FormData {
  const form = new FormData();
  files.forEach((file) => form.append('files', file));
  return form;
}

/** Estatísticas do painel. */
export const dashboardApi = {
  stats: () => unwrap<DashboardStats>(apiClient.get('/dashboard/stats')),
};

/** Kits (gestão). */
export const kitsApi = {
  list: (params: AdminListParams) =>
    unwrap<Paginated<AdminKit>>(apiClient.get('/kits', { params })),
  get: (id: string) => unwrap<AdminKit>(apiClient.get(`/kits/${id}`)),
  create: (data: KitInput) => unwrap<AdminKit>(apiClient.post('/kits', data)),
  update: (id: string, data: Partial<KitInput>) =>
    unwrap<AdminKit>(apiClient.patch(`/kits/${id}`, data)),
  remove: (id: string) => apiClient.delete(`/kits/${id}`),
  addImage: (id: string, url: string, alt?: string) =>
    unwrap<AdminKit>(apiClient.post(`/kits/${id}/images`, { url, alt })),
  removeImage: (id: string, imageId: string) =>
    unwrap<AdminKit>(apiClient.delete(`/kits/${id}/images/${imageId}`)),
};

/** Categorias (gestão). */
export const categoriesApi = {
  list: (params: AdminListParams) =>
    unwrap<Paginated<Category>>(apiClient.get('/categories', { params })),
  getOne: (id: string) => unwrap<Category>(apiClient.get(`/categories/${id}`)),
  create: (data: CategoryInput) =>
    unwrap<Category>(apiClient.post('/categories', data)),
  update: (id: string, data: CategoryInput) =>
    unwrap<Category>(apiClient.patch(`/categories/${id}`, data)),
  remove: (id: string) => apiClient.delete(`/categories/${id}`),
};

/** Coleções (gestão). */
export const collectionsApi = {
  list: (params: AdminListParams) =>
    unwrap<Paginated<Collection>>(apiClient.get('/collections', { params })),
  getOne: (id: string) =>
    unwrap<Collection>(apiClient.get(`/collections/${id}`)),
  create: (data: CollectionInput) =>
    unwrap<Collection>(apiClient.post('/collections', data)),
  update: (id: string, data: CollectionInput) =>
    unwrap<Collection>(apiClient.patch(`/collections/${id}`, data)),
  remove: (id: string) => apiClient.delete(`/collections/${id}`),
};

/** Produtos (gestão completa, incluindo galeria). */
export const productsApi = {
  list: (params: AdminListParams) =>
    unwrap<Paginated<Product>>(apiClient.get('/products/manage', { params })),
  getOne: (id: string) =>
    unwrap<Product>(apiClient.get(`/products/manage/${id}`)),
  create: (data: ProductInput) =>
    unwrap<Product>(apiClient.post('/products', data)),
  update: (id: string, data: Partial<ProductInput>) =>
    unwrap<Product>(apiClient.patch(`/products/${id}`, data)),
  remove: (id: string) => apiClient.delete(`/products/${id}`),
  duplicate: (id: string) =>
    unwrap<Product>(apiClient.post(`/products/${id}/duplicate`)),
  uploadImages: (
    id: string,
    files: File[],
    onProgress?: (percent: number) => void,
  ) =>
    unwrap<Product>(
      apiClient.post(`/products/${id}/images`, buildImageFormData(files), {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (event) => {
          if (!onProgress) return;
          const total =
            event.total ?? files.reduce((sum, f) => sum + f.size, 0);
          if (total > 0) {
            onProgress(Math.min(100, Math.round((event.loaded / total) * 100)));
          }
        },
      }),
    ),
  removeImage: (id: string, imageId: string) =>
    unwrap<Product>(apiClient.delete(`/products/${id}/images/${imageId}`)),
  addImagesByUrl: (id: string, urls: string[]) =>
    unwrap<Product>(
      apiClient.post(`/products/${id}/images/from-url`, { urls }),
    ),
  reorderImages: (id: string, images: { id: string; position: number }[]) =>
    unwrap<Product>(
      apiClient.patch(`/products/${id}/images/reorder`, { images }),
    ),
};

/** Banners (gestão). */
export const bannersApi = {
  list: (params?: AdminListParams) =>
    unwrap<Paginated<Banner>>(apiClient.get('/banners', { params })),
  create: (data: BannerInput) =>
    unwrap<Banner>(apiClient.post('/banners', data)),
  update: (id: string, data: BannerInput) =>
    unwrap<Banner>(apiClient.patch(`/banners/${id}`, data)),
  reorder: (ids: string[]) =>
    unwrap<Banner[]>(apiClient.patch('/banners/reorder', { ids })),
  remove: (id: string) => apiClient.delete(`/banners/${id}`),
};

/** Tipos de tecido (lookup editável; alimenta os badges do produto). */
export const fabricsApi = {
  list: (params?: AdminListParams) =>
    unwrap<Paginated<Fabric>>(apiClient.get('/fabrics', { params })),
  create: (data: FabricInput) =>
    unwrap<Fabric>(apiClient.post('/fabrics', data)),
  update: (id: string, data: FabricInput) =>
    unwrap<Fabric>(apiClient.patch(`/fabrics/${id}`, data)),
  remove: (id: string) => apiClient.delete(`/fabrics/${id}`),
};

/** Marcas (lookup editável; alimenta os chips de marca no produto). */
export const brandsApi = {
  list: (params?: AdminListParams) =>
    unwrap<Paginated<Brand>>(apiClient.get('/brands', { params })),
  create: (data: BrandInput) => unwrap<Brand>(apiClient.post('/brands', data)),
  update: (id: string, data: BrandInput) =>
    unwrap<Brand>(apiClient.patch(`/brands/${id}`, data)),
  remove: (id: string) => apiClient.delete(`/brands/${id}`),
};

/** Pedidos (gestão admin). */
export const ordersAdminApi = {
  list: (params?: { page?: number; limit?: number; status?: string }) =>
    unwrap<Paginated<AdminOrder>>(apiClient.get('/orders', { params })),
  getOne: (id: string) => unwrap<AdminOrder>(apiClient.get(`/orders/${id}`)),
  update: (id: string, data: UpdateOrderPayload) =>
    unwrap<AdminOrder>(apiClient.patch(`/orders/${id}`, data)),
};

/** Configurações institucionais (gestão). */
export const settingsApi = {
  list: () => unwrap<Setting[]>(apiClient.get('/settings')),
  get: (key: string) => unwrap<Setting>(apiClient.get(`/settings/${key}`)),
  upsert: (key: string, value: unknown) =>
    unwrap<Setting>(apiClient.put(`/settings/${key}`, { value })),
  remove: (key: string) => apiClient.delete(`/settings/${key}`),
};

/** Cupons (gestão). */
export const couponsApi = {
  list: (params?: AdminListParams) =>
    unwrap<Paginated<Coupon>>(apiClient.get('/coupons', { params })),
  get: (id: string) => unwrap<Coupon>(apiClient.get(`/coupons/${id}`)),
  create: (data: CouponInput) =>
    unwrap<Coupon>(apiClient.post('/coupons', data)),
  update: (id: string, data: Partial<CouponInput>) =>
    unwrap<Coupon>(apiClient.patch(`/coupons/${id}`, data)),
  remove: (id: string) => apiClient.delete(`/coupons/${id}`),
};

/** Clientes (CRM leve do CMS). */
export const customersApi = {
  list: (params: AdminListParams) =>
    unwrap<Paginated<CustomerSummary>>(apiClient.get('/customers', { params })),
  get: (id: string) =>
    unwrap<CustomerDetail>(apiClient.get(`/customers/${id}`)),
  setTags: (id: string, tags: string[]) =>
    unwrap<{ id: string; tags: string[] }>(
      apiClient.patch(`/customers/${id}/tags`, { tags }),
    ),
  addNote: (id: string, body: string) =>
    unwrap<{ id: string }>(apiClient.post(`/customers/${id}/notes`, { body })),
  removeNote: (noteId: string) =>
    apiClient.delete(`/customers/notes/${noteId}`),
};

/** Avaliações (moderação). */
export const reviewsAdminApi = {
  list: (params?: AdminListParams & { status?: ReviewStatus }) =>
    unwrap<Paginated<Review>>(apiClient.get('/reviews', { params })),
  moderate: (id: string, status: ReviewStatus) =>
    unwrap<Review>(apiClient.patch(`/reviews/${id}`, { status })),
  remove: (id: string) => apiClient.delete(`/reviews/${id}`),
};

/** Movimentações de estoque (auditoria + ajuste manual). */
export const stockMovementsApi = {
  list: (params?: AdminListParams & { productId?: string }) =>
    unwrap<Paginated<StockMovement>>(
      apiClient.get('/stock-movements', { params }),
    ),
  adjust: (data: StockAdjustmentInput) =>
    unwrap<StockMovement>(apiClient.post('/stock-movements/adjust', data)),
  overview: (
    params?: AdminListParams & { search?: string; productId?: string },
  ) =>
    unwrap<Paginated<ProductStockOverview>>(
      apiClient.get('/stock-movements/overview', { params }),
    ),
};

/** Avisos de chegada pendentes (CMS). */
export const stockAlertsAdminApi = {
  list: (params?: AdminListParams & { onlyPending?: boolean }) =>
    unwrap<Paginated<StockAlert>>(apiClient.get('/stock-alerts', { params })),
};

/** Notificações administrativas (sino). */
export const notificationsApi = {
  summary: () => unwrap<AdminNotification[]>(apiClient.get('/notifications')),
};

/** Relatórios consolidados. */
export const reportsApi = {
  sales: (days?: number) =>
    unwrap<SalesReport>(apiClient.get('/reports/sales', { params: { days } })),
  stock: (params?: { threshold?: number; days?: number }) =>
    unwrap<StockReport>(apiClient.get('/reports/stock', { params })),
  customers: (months?: number) =>
    unwrap<CustomersReport>(
      apiClient.get('/reports/customers', { params: { months } }),
    ),
  geography: (days?: number) =>
    unwrap<import('@/types/admin').GeographyReport>(
      apiClient.get('/reports/geography', { params: { days } }),
    ),
  basket: (days?: number, limit?: number) =>
    unwrap<import('@/types/admin').BasketPair[]>(
      apiClient.get('/reports/basket', { params: { days, limit } }),
    ),
  topSearches: (days?: number, limit?: number) =>
    unwrap<import('@/types/admin').TopSearch[]>(
      apiClient.get('/reports/top-searches', { params: { days, limit } }),
    ),
};

/** Import CSV de produtos (admin). */
export const productsImportApi = {
  import: (csv: string) =>
    unwrap<import('@/types/admin').ImportProductsResult>(
      apiClient.post('/products/import', { csv }),
    ),
};

/** Biblioteca de mídia. */
export const mediaApi = {
  list: (params?: AdminListParams) =>
    unwrap<Paginated<MediaObject>>(apiClient.get('/media', { params })),
  upload: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return unwrap<UploadedObject>(
      apiClient.post('/media', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    );
  },
  remove: (key: string) => apiClient.delete('/media', { params: { key } }),
};

/** Perfil próprio do usuário do CMS (admin/editor). */
export const profileApi = {
  /**
   * Envia um arquivo e define como foto de perfil do usuário autenticado.
   *
   * @param file - Imagem selecionada.
   * @returns Perfil atualizado (com a nova `avatarUrl`).
   */
  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return unwrap<AuthUser>(
      apiClient.post('/users/me/avatar', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    );
  },
};
