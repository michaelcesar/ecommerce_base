'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useShippingQuote } from '@/hooks/useShippingQuote';
import { formatCurrency } from '@/lib/utils';

/**
 * Calculadora de frete embutida na ficha do produto.
 *
 * Cliente digita CEP → mostra opções para 1 unidade do produto atual sem
 * precisar adicionar à sacola. Útil pra dar transparência antes do checkout.
 */
export function ProductShippingCalculator({
  productId,
}: {
  productId: string;
}) {
  const [cep, setCep] = useState('');
  const { quote, loading, error, fetchQuote } = useShippingQuote();

  return (
    <div className="rounded-lg border border-border p-4 space-y-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        Calcular frete
      </p>
      <div className="flex gap-2">
        <Input
          inputMode="numeric"
          placeholder="00000-000"
          value={cep}
          onChange={(e) => setCep(e.target.value)}
          aria-label="CEP de destino"
          className="h-9 text-sm"
        />
        <Button
          size="sm"
          variant="outline"
          onClick={() => fetchQuote(cep, [{ productId, quantity: 1 }])}
          disabled={loading || !cep.trim()}
        >
          {loading ? 'Calculando…' : 'Calcular'}
        </Button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
      {quote && quote.options.length > 0 && (
        <ul className="space-y-1.5 text-sm">
          {quote.options.map((opt) => (
            <li
              key={`${opt.carrier}-${opt.service}`}
              className="flex items-center justify-between rounded border border-border px-3 py-2"
            >
              <div>
                <p className="font-medium">{opt.carrier}</p>
                <p className="text-xs text-muted-foreground">
                  {opt.service} · {opt.deadlineDays}d
                </p>
              </div>
              <span className="tabular-nums">
                {opt.price === 0 ? 'Grátis' : formatCurrency(opt.price)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
