'use client';

import { useQuery } from '@tanstack/react-query';

import { useCustomerAuth } from '@/contexts/customer-auth-context';
import { ordersService } from '@/services/customer.service';

const KEYS = {
  all: ['my-orders'] as const,
  list: ['my-orders', 'list'] as const,
  detail: (id: string) => ['my-orders', 'detail', id] as const,
};

/** Lista os pedidos do cliente autenticado (vitrine). */
export function useMyOrders() {
  const { isLoggedIn } = useCustomerAuth();
  return useQuery({
    queryKey: KEYS.list,
    queryFn: ordersService.listMine,
    enabled: isLoggedIn,
  });
}

/** Detalha um pedido do cliente autenticado. */
export function useMyOrder(id: string | undefined) {
  const { isLoggedIn } = useCustomerAuth();
  return useQuery({
    queryKey: KEYS.detail(id ?? ''),
    queryFn: () => ordersService.getOne(id as string),
    enabled: isLoggedIn && Boolean(id),
  });
}
