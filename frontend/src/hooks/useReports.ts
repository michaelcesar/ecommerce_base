import { useQuery } from '@tanstack/react-query';

import { reportsApi } from '@/services/admin.service';

const KEYS = {
  sales: (days?: number) => ['reports', 'sales', days] as const,
  stock: (threshold?: number, days?: number) =>
    ['reports', 'stock', threshold, days] as const,
  customers: (months?: number) => ['reports', 'customers', months] as const,
  geography: (days?: number) => ['reports', 'geography', days] as const,
  basket: (days?: number, limit?: number) =>
    ['reports', 'basket', days, limit] as const,
  topSearches: (days?: number, limit?: number) =>
    ['reports', 'top-searches', days, limit] as const,
};

/** Relatório de vendas (KPIs + top produtos). */
export function useSalesReport(days?: number) {
  return useQuery({
    queryKey: KEYS.sales(days),
    queryFn: () => reportsApi.sales(days),
  });
}

/** Relatório de estoque (ruptura + slow movers). */
export function useStockReport(threshold?: number, days?: number) {
  return useQuery({
    queryKey: KEYS.stock(threshold, days),
    queryFn: () => reportsApi.stock({ threshold, days }),
  });
}

/** Relatório de clientes (LTV + recompra). */
export function useCustomersReport(months?: number) {
  return useQuery({
    queryKey: KEYS.customers(months),
    queryFn: () => reportsApi.customers(months),
  });
}

/** Heatmap geográfico (vendas por UF). */
export function useGeographyReport(days?: number) {
  return useQuery({
    queryKey: KEYS.geography(days),
    queryFn: () => reportsApi.geography(days),
  });
}

/** Análise de cesta (produtos comprados juntos). */
export function useBasketReport(days?: number, limit?: number) {
  return useQuery({
    queryKey: KEYS.basket(days, limit),
    queryFn: () => reportsApi.basket(days, limit),
  });
}

/** Top buscas sem resultado. */
export function useTopSearches(days?: number, limit?: number) {
  return useQuery({
    queryKey: KEYS.topSearches(days, limit),
    queryFn: () => reportsApi.topSearches(days, limit),
  });
}
