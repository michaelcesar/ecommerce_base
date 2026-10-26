/**
 * Tipos do módulo de frete (cálculo).
 *
 * O módulo é provider-agnóstico: define-se uma interface ({@link ShippingProvider})
 * e adapta-se a integração externa. Hoje há Melhor Envio + Mock; amanhã pode
 * entrar Frenet, Kangu ou Correios SIGEP sem mexer no resto.
 */

/** Item da sacola normalizado para cálculo (já com dimensões agregadas). */
export interface ShippingItem {
  productId: string;
  productName: string;
  quantity: number;
  weightGrams: number;
  widthCm: number;
  heightCm: number;
  lengthCm: number;
  unitPrice: number;
}

/** Opção de frete retornada por um provider. */
export interface ShippingOption {
  carrier: string;
  service: string;
  price: number;
  deadlineDays: number;
  /** Provider que originou a opção (mero rótulo para o front). */
  source: 'melhor-envio' | 'mock';
  /** Mensagem de aviso opcional (ex.: "valores estimados"). */
  notice?: string;
}

/** Resultado do cálculo. Vazio quando origem/destino/dimensões inválidos. */
export interface ShippingQuoteResult {
  options: ShippingOption[];
  originCep: string;
  destinationCep: string;
}

/** Contrato comum entre provedores de frete. */
export interface ShippingProvider {
  readonly name: string;
  quote(
    originCep: string,
    destinationCep: string,
    items: ShippingItem[],
  ): Promise<ShippingOption[]>;
}
