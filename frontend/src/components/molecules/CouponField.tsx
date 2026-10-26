'use client';

import { Check, Tag, X } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCoupon } from '@/hooks/useCoupon';
import { cn } from '@/lib/utils';

interface CouponFieldProps {
  /** Subtotal atual sobre o qual o cupom será calculado. */
  subtotal: number;
  /** Callback chamado quando o cupom é aceito (passa código + desconto). */
  onApply: (info: { code: string; discount: number }) => void;
  /** Callback ao limpar o cupom aplicado. */
  onClear: () => void;
}

/**
 * Campo de entrada de cupom de desconto com validação no servidor.
 *
 * Em sucesso, chama `onApply` com o código e o desconto absoluto; em
 * rejeição, exibe `result.reason`. O carrinho fica responsável por subtrair
 * o desconto do total e enviar o `code` no checkout.
 */
export function CouponField({ subtotal, onApply, onClear }: CouponFieldProps) {
  const { result, loading, apply, clear } = useCoupon();
  const [code, setCode] = useState('');

  const handleApply = async () => {
    if (!code.trim()) return;
    await apply(code.trim(), subtotal);
  };

  if (result?.accepted && result.coupon) {
    return (
      <div className="flex items-center justify-between rounded-md border border-border bg-muted/40 px-3 py-2 text-sm">
        <div className="flex items-center gap-2">
          <Tag className="size-4 text-emerald-600" aria-hidden="true" />
          <div>
            <p className="font-medium">{result.coupon.code}</p>
            <p className="text-xs text-muted-foreground">
              Desconto de R${' '}
              {(result.discount ?? 0).toFixed(2).replace('.', ',')}
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Remover cupom"
          onClick={() => {
            clear();
            setCode('');
            onClear();
          }}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex gap-2">
        <Input
          placeholder="Cupom"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          className="h-9 text-sm"
          aria-label="Código do cupom"
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={async () => {
            await handleApply();
            if (result?.accepted && result.coupon) {
              onApply({
                code: result.coupon.code,
                discount: result.discount ?? 0,
              });
            }
          }}
          disabled={loading || !code.trim()}
        >
          {loading ? (
            'Validando…'
          ) : (
            <>
              <Check className="size-4" aria-hidden="true" />
              Aplicar
            </>
          )}
        </Button>
      </div>
      {result && !result.accepted && (
        <p className={cn('text-xs text-destructive')}>{result.reason}</p>
      )}
    </div>
  );
}
