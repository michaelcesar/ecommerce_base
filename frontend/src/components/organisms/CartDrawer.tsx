'use client';

import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Price } from '@/components/atoms/Price';
import { CheckoutConfirmModal } from '@/components/organisms/CheckoutConfirmModal';
import { CouponField } from '@/components/molecules/CouponField';
import { ShippingCalculator } from '@/components/molecules/ShippingCalculator';
import { useCart } from '@/contexts/cart-context';
import { useCheckoutWhatsApp } from '@/hooks/useCheckoutWhatsApp';
import type { ShippingChoice } from '@/types/admin';

/**
 * Drawer lateral da sacola de compras.
 *
 * Lista os itens, permite ajustar quantidades e remover peças. Ao clicar em
 * "Finalizar", exibe o {@link CheckoutConfirmModal} para revisão e aviso sobre
 * o WhatsApp antes de delegar a criação do pedido + abertura do link para o
 * hook {@link useCheckoutWhatsApp}.
 */
export function CartDrawer() {
  const {
    items,
    isOpen,
    totalPrice,
    removeItem,
    updateQty,
    clear,
    closeDrawer,
  } = useCart();
  const { loading, createdOrderId, confirm, resetOrderId } =
    useCheckoutWhatsApp();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [coupon, setCoupon] = useState<{
    code: string;
    discount: number;
  } | null>(null);
  const [shipping, setShipping] = useState<ShippingChoice | null>(null);
  const finalTotal = Math.max(
    0,
    totalPrice - (coupon?.discount ?? 0) + (shipping?.price ?? 0),
  );

  const handleOpenConfirm = () => {
    resetOrderId();
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    await confirm({ couponCode: coupon?.code ?? null, shipping });
    setConfirmOpen(false);
  };

  return (
    <>
      {isOpen ? (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[var(--app-z-overlay)] bg-black/50 backdrop-blur-sm"
          onClick={closeDrawer}
        />
      ) : null}

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Sacola de compras"
        className={[
          'fixed inset-y-0 right-0 z-[var(--app-z-modal)] flex w-full max-w-md flex-col bg-background shadow-2xl transition-transform duration-300',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        ].join(' ')}
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <h2 className="text-lg font-semibold">Sacola</h2>
          <button
            type="button"
            aria-label="Fechar sacola"
            className="text-muted-foreground transition-opacity hover:opacity-60"
            onClick={closeDrawer}
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <ShoppingBag
              className="size-12 text-muted-foreground/40"
              aria-hidden="true"
            />
            <p className="text-muted-foreground">Sua sacola está vazia.</p>
            <Button variant="outline" size="sm" onClick={closeDrawer}>
              Continuar comprando
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border overflow-y-auto px-6">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.sizeLabel}-${item.colorLabel ?? ''}`}
                  className="flex gap-4 py-5"
                >
                  {item.imageUrl ? (
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-md bg-muted">
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex size-20 shrink-0 items-center justify-center rounded-md bg-muted">
                      <ShoppingBag
                        className="size-6 text-muted-foreground/40"
                        aria-hidden="true"
                      />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col gap-1">
                    <p className="text-sm font-medium leading-snug">
                      {item.productName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Tamanho: {item.sizeLabel}
                      {item.colorLabel ? ` · Cor: ${item.colorLabel}` : ''}
                    </p>
                    <Price
                      value={String(item.price * item.quantity)}
                      className="mt-auto text-sm"
                    />
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Diminuir quantidade"
                        className="flex size-7 items-center justify-center rounded-md border border-border transition-colors hover:bg-muted"
                        onClick={() =>
                          updateQty(
                            {
                              productId: item.productId,
                              sizeLabel: item.sizeLabel,
                              colorLabel: item.colorLabel,
                            },
                            item.quantity - 1,
                          )
                        }
                      >
                        <Minus className="size-3" aria-hidden="true" />
                      </button>
                      <span className="w-6 text-center text-sm tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Aumentar quantidade"
                        className="flex size-7 items-center justify-center rounded-md border border-border transition-colors hover:bg-muted"
                        onClick={() =>
                          updateQty(
                            {
                              productId: item.productId,
                              sizeLabel: item.sizeLabel,
                              colorLabel: item.colorLabel,
                            },
                            item.quantity + 1,
                          )
                        }
                      >
                        <Plus className="size-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remover ${item.productName}`}
                        className="ml-auto text-muted-foreground transition-opacity hover:opacity-60"
                        onClick={() =>
                          removeItem({
                            productId: item.productId,
                            sizeLabel: item.sizeLabel,
                            colorLabel: item.colorLabel,
                          })
                        }
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-border px-6 py-6 space-y-4">
              <ShippingCalculator
                items={items.map((i) => ({
                  productId: i.productId,
                  quantity: i.quantity,
                }))}
                selected={shipping}
                onSelect={setShipping}
                onClear={() => setShipping(null)}
              />

              <CouponField
                subtotal={totalPrice}
                onApply={(info) => setCoupon(info)}
                onClear={() => setCoupon(null)}
              />

              {(coupon || shipping) && (
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Subtotal</span>
                  <Price value={String(totalPrice)} className="text-xs" />
                </div>
              )}
              {coupon && (
                <div className="flex items-center justify-between text-xs text-emerald-600">
                  <span>Desconto ({coupon.code})</span>
                  <span>
                    − R$ {coupon.discount.toFixed(2).replace('.', ',')}
                  </span>
                </div>
              )}
              {shipping && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    Frete ({shipping.carrier} · {shipping.service})
                  </span>
                  <span>R$ {shipping.price.toFixed(2).replace('.', ',')}</span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total</span>
                <Price
                  value={String(finalTotal)}
                  className="text-lg font-semibold"
                />
              </div>

              <Button
                size="lg"
                className="w-full gap-2 bg-[#25D366] text-white hover:bg-[#1ebe5a]"
                onClick={handleOpenConfirm}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-5 fill-current"
                  aria-hidden="true"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Finalizar pelo WhatsApp
              </Button>

              <button
                type="button"
                className="w-full text-center text-xs text-muted-foreground underline-offset-4 hover:underline"
                onClick={clear}
              >
                Esvaziar sacola
              </button>
            </div>
          </>
        )}
      </aside>

      <CheckoutConfirmModal
        open={confirmOpen}
        items={items}
        total={finalTotal}
        orderId={createdOrderId}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmOpen(false)}
        loading={loading}
      />
    </>
  );
}
