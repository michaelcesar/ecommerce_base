'use client';

import { Truck } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useShippingQuote } from '@/hooks/useShippingQuote';
import { formatCurrency } from '@/lib/utils';
import type { ShippingChoice } from '@/types/admin';

interface ShippingCalculatorProps {
  /** Itens da sacola (produto + quantidade). */
  items: { productId: string; quantity: number }[];
  /** Frete atualmente escolhido (para destacar a opção). */
  selected?: ShippingChoice | null;
  /** Callback ao escolher uma opção. */
  onSelect: (choice: ShippingChoice) => void;
  /** Callback ao limpar a seleção. */
  onClear: () => void;
}

/**
 * Bloco de cálculo de frete inline (carrinho).
 *
 * Input de CEP + botão "Calcular" → lista de opções com radio. Ao selecionar,
 * propaga `ShippingChoice` para o pai (que soma no total e envia no pedido).
 * Mensagens de erro (dimensões ausentes, CEP inválido, origem não
 * configurada) chegam aqui já formatadas pelo hook.
 */
export function ShippingCalculator({
  items,
  selected,
  onSelect,
  onClear,
}: ShippingCalculatorProps) {
  const [cep, setCep] = useState(selected?.cep ?? '');
  const { quote, loading, error, fetchQuote } = useShippingQuote();

  const handleCalc = async () => {
    await fetchQuote(cep, items);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        <Truck className="size-4" aria-hidden="true" />
        Calcular frete
      </div>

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
          type="button"
          size="sm"
          variant="outline"
          onClick={handleCalc}
          disabled={loading || !cep.trim()}
        >
          {loading ? 'Calculando…' : 'Calcular'}
        </Button>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      {quote && quote.options.length > 0 && (
        <ul className="space-y-1.5">
          {quote.options.map((opt) => {
            const isActive =
              selected?.carrier === opt.carrier &&
              selected?.service === opt.service;
            return (
              <li key={`${opt.carrier}-${opt.service}`}>
                <button
                  type="button"
                  aria-pressed={isActive}
                  onClick={() =>
                    onSelect({
                      cep: quote.destinationCep,
                      carrier: opt.carrier,
                      service: opt.service,
                      price: opt.price,
                      deadlineDays: opt.deadlineDays,
                    })
                  }
                  className={[
                    'flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-sm transition-colors',
                    isActive
                      ? 'border-foreground bg-muted/40'
                      : 'border-border hover:border-foreground/50',
                  ].join(' ')}
                >
                  <div>
                    <p className="font-medium">{opt.carrier}</p>
                    <p className="text-xs text-muted-foreground">
                      {opt.service} · {opt.deadlineDays}d
                    </p>
                  </div>
                  <span className="tabular-nums">
                    {formatCurrency(opt.price)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {selected && (
        <button
          type="button"
          onClick={onClear}
          className="text-xs text-muted-foreground underline-offset-2 hover:underline"
        >
          Remover frete selecionado
        </button>
      )}

      {quote?.options[0]?.notice && (
        <p className="text-[11px] italic text-muted-foreground">
          {quote.options[0].notice}
        </p>
      )}
    </div>
  );
}
