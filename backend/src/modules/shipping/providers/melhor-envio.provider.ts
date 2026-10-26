import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { Env } from '../../../config/env.validation';
import type { ShippingItem, ShippingOption, ShippingProvider } from '../types';

/**
 * Forma do item esperada pelo endpoint `/me/shipment/calculate` do Melhor
 * Envio (https://docs.melhorenvio.com.br/reference/calcular-frete).
 */
interface MEProduct {
  id: string;
  width: number;
  height: number;
  length: number;
  weight: number;
  insurance_value: number;
  quantity: number;
}

interface MERate {
  id: number;
  name: string;
  price: string;
  custom_price?: string;
  delivery_time?: number;
  custom_delivery_time?: number;
  error?: string;
  company: { id: number; name: string; picture?: string };
}

/**
 * Integração com o Melhor Envio (https://melhorenvio.com.br).
 *
 * Calcula preços e prazos para múltiplas transportadoras em uma única
 * chamada. Usa o token Bearer no header e respeita o flag de sandbox.
 *
 * Quando a API responde com `error` para uma transportadora específica
 * (ex.: peso fora do limite), apenas filtramos aquela e seguimos com as
 * demais — não falhamos o request inteiro.
 */
@Injectable()
export class MelhorEnvioProvider implements ShippingProvider {
  readonly name = 'melhor-envio';
  private readonly logger = new Logger(MelhorEnvioProvider.name);

  constructor(private readonly config: ConfigService<Env, true>) {}

  /** `true` quando o token está configurado e a integração deve ser usada. */
  isConfigured(): boolean {
    return Boolean(this.config.get('MELHOR_ENVIO_TOKEN', { infer: true }));
  }

  async quote(
    originCep: string,
    destinationCep: string,
    items: ShippingItem[],
  ): Promise<ShippingOption[]> {
    const token = this.config.get('MELHOR_ENVIO_TOKEN', { infer: true });
    const sandbox = this.config.get('MELHOR_ENVIO_SANDBOX', { infer: true });
    if (!token) return [];

    const baseUrl = sandbox
      ? 'https://sandbox.melhorenvio.com.br'
      : 'https://melhorenvio.com.br';

    const body = {
      from: { postal_code: onlyDigits(originCep) },
      to: { postal_code: onlyDigits(destinationCep) },
      products: items.map<MEProduct>((i) => ({
        id: i.productId,
        width: Math.max(i.widthCm, 11),
        height: Math.max(i.heightCm, 2),
        length: Math.max(i.lengthCm, 16),
        weight: Math.max(i.weightGrams / 1000, 0.1),
        insurance_value: i.unitPrice,
        quantity: i.quantity,
      })),
    };

    try {
      const response = await fetch(`${baseUrl}/api/v2/me/shipment/calculate`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'User-Agent': 'EcommerceBase/1.0 (contato@example.com)',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        this.logger.warn(
          `Melhor Envio retornou ${response.status} ${response.statusText}.`,
        );
        return [];
      }

      const rates = (await response.json()) as MERate[];
      return rates
        .filter((r) => !r.error && r.price)
        .map<ShippingOption>((r) => ({
          carrier: r.company.name,
          service: r.name,
          price: Number(r.custom_price ?? r.price),
          deadlineDays: r.custom_delivery_time ?? r.delivery_time ?? 0,
          source: 'melhor-envio',
        }));
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao consultar Melhor Envio: ${message}`);
      return [];
    }
  }
}

/** Remove qualquer não-dígito (a API exige só dígitos no CEP). */
function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}
