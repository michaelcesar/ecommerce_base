import { useQuery } from '@tanstack/react-query';

import { paymentsClientApi } from '@/services/payments.service';

const KEYS = {
  availability: ['payments', 'availability'] as const,
  pix: (orderId: string | undefined) => ['payments', 'pix', orderId] as const,
};

/**
 * Indica se o PIX está habilitado (Mercado Pago configurado no backend).
 *
 * O carrinho consulta este hook para decidir se mostra o botão "Pagar com
 * PIX". Cache longo (5min) porque a config raramente muda em runtime.
 */
export function usePaymentAvailability() {
  return useQuery({
    queryKey: KEYS.availability,
    queryFn: paymentsClientApi.availability,
    staleTime: 5 * 60_000,
  });
}

/**
 * Cria/recupera o pagamento PIX para um pedido.
 *
 * A query só dispara quando `orderId` está definido — o componente passa
 * `undefined` enquanto o pedido ainda não foi criado e ativa quando o
 * checkout devolve o ID. Sem retry porque PIX já gerado não deve ser
 * reemitido por erro de rede.
 */
export function usePixPayment(orderId: string | undefined) {
  return useQuery({
    queryKey: KEYS.pix(orderId),
    queryFn: () => paymentsClientApi.createPix(orderId as string),
    enabled: Boolean(orderId),
    retry: false,
    refetchOnWindowFocus: false,
  });
}
