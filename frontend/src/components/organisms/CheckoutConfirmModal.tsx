'use client';

import { AlertCircle, MessageCircle, QrCode, X } from 'lucide-react';
import { useState } from 'react';

import { PixCheckoutModal } from '@/components/organisms/PixCheckoutModal';
import { Button } from '@/components/ui/button';
import { Price } from '@/components/atoms/Price';
import type { CartItem } from '@/contexts/cart-context';
import { usePaymentAvailability } from '@/hooks/usePixPayment';

/**
 * Modal de confirmação antes de enviar o pedido ao WhatsApp.
 *
 * Resume os itens, exibe o total e mostra o aviso de que a finalização é via
 * WhatsApp e que o pedido pode ser cancelado a qualquer momento.
 */
export function CheckoutConfirmModal({
  open,
  items,
  total,
  orderId,
  onConfirm,
  onCancel,
  loading,
}: {
  open: boolean;
  items: CartItem[];
  total: number;
  orderId?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const [pixOpen, setPixOpen] = useState(false);
  const { data: availability } = usePaymentAvailability();
  const pixAvailable = Boolean(availability?.pix);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[var(--app-z-modal)] flex items-end sm:items-center justify-center bg-black/60 p-4"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Confirmar pedido"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-border bg-background text-foreground shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-border">
          <h2 className="text-lg font-semibold">Confirmar pedido</h2>
          <button
            type="button"
            aria-label="Cancelar"
            onClick={onCancel}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-4 space-y-3 max-h-60 overflow-y-auto">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.sizeLabel}-${item.colorLabel ?? ''}`}
              className="flex items-center justify-between text-sm"
            >
              <span className="text-foreground">
                {item.productName}{' '}
                <span className="text-muted-foreground">
                  (
                  {[item.sizeLabel, item.colorLabel]
                    .filter(Boolean)
                    .join(' / ')}
                  )
                </span>
                {item.quantity > 1 ? (
                  <span className="text-muted-foreground">
                    {' '}
                    ×{item.quantity}
                  </span>
                ) : null}
              </span>
              <Price
                value={String(item.price * item.quantity)}
                className="text-sm tabular-nums"
              />
            </div>
          ))}
        </div>

        <div className="px-6 pt-2 pb-4 border-t border-border flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Total</span>
          <Price value={String(total)} className="font-semibold" />
        </div>

        <div className="mx-6 mb-4 rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40 px-4 py-3 flex gap-3">
          <AlertCircle
            className="size-4 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-300">
            Ao confirmar, um pedido será gerado e você será redirecionado ao
            <strong> WhatsApp</strong> para finalizar a compra com nossa equipe.
            Fique à vontade para cancelar a qualquer momento — sem compromisso.
          </p>
        </div>

        {orderId ? (
          <p className="text-center text-xs text-muted-foreground pb-2">
            Pedido <span className="font-mono font-medium">{orderId}</span>
          </p>
        ) : null}

        <div className="px-6 pb-6 flex flex-col gap-3">
          <Button
            size="lg"
            className="w-full gap-2 bg-[#25D366] text-white hover:bg-[#1ebe5a]"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? (
              'Gerando pedido…'
            ) : (
              <>
                <MessageCircle className="size-5" aria-hidden="true" />
                Confirmar e ir ao WhatsApp
              </>
            )}
          </Button>

          {orderId && pixAvailable && (
            <Button
              size="lg"
              variant="outline"
              className="w-full gap-2"
              onClick={() => setPixOpen(true)}
            >
              <QrCode className="size-5" aria-hidden="true" />
              Pagar com PIX agora
            </Button>
          )}

          <button
            type="button"
            onClick={onCancel}
            className="text-center text-sm text-muted-foreground underline-offset-4 hover:underline"
          >
            Voltar e editar sacola
          </button>
        </div>
      </div>

      <PixCheckoutModal
        open={pixOpen}
        orderId={orderId}
        onClose={() => setPixOpen(false)}
      />
    </div>
  );
}
