import { useState } from 'react';
import { toast } from 'sonner';

import { useCart, type CartItem } from '@/contexts/cart-context';
import { customerApi } from '@/lib/customer-api';
import { apiErrorMessage } from '@/lib/utils';
import { readUtm } from '@/lib/utm';
import { ordersService } from '@/services/customer.service';

interface SettingEnvelope {
  data: { id: string; key: string; value: unknown };
}

/**
 * Lê o número do WhatsApp configurado nas Configurações da loja.
 *
 * @returns Número (string) ou `null` se a configuração não existir.
 */
async function fetchWhatsAppNumber(): Promise<string | null> {
  try {
    const response = await customerApi.get<SettingEnvelope>(
      '/settings/whatsapp_number',
    );
    const value = response.data.data.value;
    return typeof value === 'string' ? value : null;
  } catch {
    return null;
  }
}

/**
 * Monta a mensagem do WhatsApp com itens, total e identificador do pedido.
 *
 * @param items - Linhas da sacola, já consolidadas.
 * @param total - Total monetário (R$) do pedido.
 * @param orderId - Identificador retornado pelo backend para reconciliação.
 * @returns Texto em pt-BR pronto para encodar na URL `wa.me`.
 */
function buildWhatsAppMessage(
  items: CartItem[],
  total: number,
  orderId: string,
): string {
  const lines = items.map((i) => {
    const variant = [i.sizeLabel, i.colorLabel].filter(Boolean).join(' / ');
    return `• ${i.productName} (${variant}) — ${i.quantity}x — R$ ${(i.price * i.quantity).toFixed(2).replace('.', ',')}`;
  });
  return (
    `Olá! Gostaria de finalizar meu pedido *#${orderId}*:\n\n` +
    `${lines.join('\n')}\n\n` +
    `*Total: R$ ${total.toFixed(2).replace('.', ',')}*`
  );
}

interface UseCheckoutWhatsAppResult {
  /** Indica se a confirmação está em andamento (criando pedido + montando link). */
  loading: boolean;
  /** ID do pedido criado no backend (definido após o sucesso da criação). */
  createdOrderId: string | undefined;
  /**
   * Cria o pedido, busca o número do WhatsApp, abre o `wa.me` em nova aba e
   * limpa a sacola. Exibe `toast.error` em caso de falha.
   *
   * @param options.couponCode - Cupom já validado a aplicar no pedido (opcional).
   * @param options.shipping   - Snapshot do frete escolhido (opcional).
   */
  confirm: (options?: {
    couponCode?: string | null;
    shipping?: import('@/types/admin').ShippingChoice | null;
  }) => Promise<void>;
  /** Reseta o `createdOrderId` antes de abrir a modal de confirmação. */
  resetOrderId: () => void;
}

/**
 * Encapsula o fluxo de checkout via WhatsApp:
 * - cria o pedido no backend (`PENDING_WHATSAPP` reserva estoque);
 * - consulta `settings/whatsapp_number`;
 * - abre `wa.me` com mensagem pronta;
 * - limpa a sacola.
 *
 * Foi extraído de `CartDrawer` para manter o organismo focado em UI e permitir
 * teste isolado do fluxo.
 */
export function useCheckoutWhatsApp(): UseCheckoutWhatsAppResult {
  const { items, totalPrice, clear, closeDrawer } = useCart();
  const [loading, setLoading] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<string | undefined>();

  const confirm = async (options?: {
    couponCode?: string | null;
    shipping?: import('@/types/admin').ShippingChoice | null;
  }): Promise<void> => {
    setLoading(true);
    try {
      const order = await ordersService.create(
        items.map((i) => ({
          productId: i.productId,
          productName: i.productName,
          sizeLabel: i.sizeLabel,
          colorName: i.colorLabel ?? null,
          quantity: i.quantity,
          unitPrice: i.price,
        })),
        {
          couponCode: options?.couponCode ?? null,
          shipping: options?.shipping ?? null,
          utm: readUtm(),
        },
      );

      setCreatedOrderId(order.id);

      const number = await fetchWhatsAppNumber();
      if (!number) {
        toast.error(
          'Número do WhatsApp não configurado. Entre em contato pela loja.',
        );
        return;
      }

      const message = buildWhatsAppMessage(items, totalPrice, order.id);
      window.open(
        `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
        '_blank',
        'noopener,noreferrer',
      );

      clear();
      closeDrawer();
    } catch (error) {
      toast.error(
        apiErrorMessage(
          error,
          'Não foi possível gerar o pedido. Tente novamente.',
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    createdOrderId,
    confirm,
    resetOrderId: () => setCreatedOrderId(undefined),
  };
}
