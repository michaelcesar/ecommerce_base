'use client';

import { Check, Copy, QrCode } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { usePixPayment } from '@/hooks/usePixPayment';
import { formatCurrency } from '@/lib/utils';

interface PixCheckoutModalProps {
  open: boolean;
  orderId: string | undefined;
  onClose: () => void;
}

/**
 * Modal que cria um pagamento PIX (Mercado Pago) e mostra QR + copia-e-cola.
 *
 * O webhook do backend marca o pedido como `CONFIRMED` quando o pagamento é
 * aprovado — o cliente fica nesta modal e pode acompanhar em /meus-pedidos.
 */
export function PixCheckoutModal({
  open,
  orderId,
  onClose,
}: PixCheckoutModalProps) {
  const {
    data: payment,
    isLoading,
    isError,
  } = usePixPayment(open ? orderId : undefined);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!payment?.copyPaste) return;
    await navigator.clipboard.writeText(payment.copyPaste);
    setCopied(true);
    toast.success('Código PIX copiado.');
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <Modal open={open} onClose={onClose} title="Pagar com PIX">
      {isError ? (
        <p className="py-6 text-center text-sm text-destructive">
          Não foi possível gerar o PIX agora. Tente pelo WhatsApp.
        </p>
      ) : isLoading || !payment ? (
        <div className="space-y-3 py-6 text-center">
          <Skeleton className="mx-auto size-48" />
          <Skeleton className="mx-auto h-4 w-40" />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-md border border-border bg-muted/40 px-4 py-3 text-sm">
            <span className="flex items-center gap-2">
              <QrCode
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
              Total
            </span>
            <strong className="tabular-nums">
              {formatCurrency(payment.amount)}
            </strong>
          </div>

          <img
            src={`data:image/png;base64,${payment.qrCodeBase64}`}
            alt="QR code PIX"
            className="mx-auto size-64 rounded-md border border-border bg-white p-2"
          />

          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Ou copie o código
            </p>
            <div className="flex gap-2">
              <input
                readOnly
                value={payment.copyPaste}
                className="flex-1 rounded-md border border-border bg-muted/30 px-3 py-2 text-xs font-mono outline-none"
                onClick={(e) => (e.target as HTMLInputElement).select()}
              />
              <Button size="sm" onClick={copy}>
                {copied ? (
                  <Check className="size-4" aria-hidden="true" />
                ) : (
                  <Copy className="size-4" aria-hidden="true" />
                )}
              </Button>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Quando o pagamento for confirmado, seu pedido muda automaticamente
            para &quot;Confirmado&quot;. Você pode acompanhar em &quot;Meus
            pedidos&quot;.
          </p>
        </div>
      )}
    </Modal>
  );
}
