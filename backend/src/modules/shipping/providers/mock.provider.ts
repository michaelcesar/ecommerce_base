import { Injectable } from '@nestjs/common';

import type { ShippingItem, ShippingOption, ShippingProvider } from '../types';

/** Limite até onde a faixa "tabela simples" continua válida (g). */
const HEAVY_THRESHOLD = 1500;

/**
 * Provider de frete simulado.
 *
 * Calcula um valor estimado por peso para que o cálculo de frete funcione
 * mesmo sem credenciais externas. Útil em dev/sandbox e como fallback. NÃO
 * use em produção — os preços e prazos são fictícios.
 *
 * Tabela (estimativa): faixa de peso → frete econômico (R$, 7d) +
 * expresso (R$, 3d).
 */
@Injectable()
export class MockShippingProvider implements ShippingProvider {
  readonly name = 'mock';

  async quote(
    originCep: string,
    destinationCep: string,
    items: ShippingItem[],
  ): Promise<ShippingOption[]> {
    const totalGrams = items.reduce(
      (sum, i) => sum + i.weightGrams * i.quantity,
      0,
    );
    const distanceFactor = this.distanceFactor(originCep, destinationCep);

    const baseEcon = this.basePrice(totalGrams, 18, 30) * distanceFactor;
    const baseExp = this.basePrice(totalGrams, 28, 48) * distanceFactor;

    return [
      {
        carrier: 'Correios',
        service: 'PAC (estimado)',
        price: round(baseEcon),
        deadlineDays: 7,
        source: 'mock',
        notice:
          'Estimativa local — configure MELHOR_ENVIO_TOKEN para preços reais.',
      },
      {
        carrier: 'Correios',
        service: 'SEDEX (estimado)',
        price: round(baseExp),
        deadlineDays: 3,
        source: 'mock',
        notice:
          'Estimativa local — configure MELHOR_ENVIO_TOKEN para preços reais.',
      },
    ];
  }

  /**
   * Faz uma curva linear entre dois preços-âncora conforme o peso.
   *
   * @param grams - Peso total (g).
   * @param min - Preço para peso desprezível.
   * @param max - Preço para `HEAVY_THRESHOLD` gramas.
   */
  private basePrice(grams: number, min: number, max: number): number {
    const factor = Math.min(1, grams / HEAVY_THRESHOLD);
    return min + (max - min) * factor;
  }

  /**
   * Aproxima distância pelo prefixo do CEP (proxy grosseiro de região).
   *
   * O cálculo real é responsabilidade de quem vende — aqui só queremos
   * variar um pouco o frete entre clientes da mesma cidade vs distantes.
   */
  private distanceFactor(originCep: string, destinationCep: string): number {
    const a = onlyDigits(originCep).slice(0, 2);
    const b = onlyDigits(destinationCep).slice(0, 2);
    if (!a || !b) return 1;
    const delta = Math.abs(Number(a) - Number(b));
    return 1 + Math.min(delta / 50, 0.6);
  }
}

/** Remove qualquer não-dígito do CEP (compatível com input mascarado). */
function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/** Arredonda para 2 casas decimais (Number, não string). */
function round(value: number): number {
  return Math.round(value * 100) / 100;
}
