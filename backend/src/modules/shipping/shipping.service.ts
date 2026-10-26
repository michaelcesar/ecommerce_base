import { BadRequestException, Injectable } from '@nestjs/common';

import { PrismaService } from '../../common/prisma/prisma.service';
import { SettingsService } from '../settings/settings.service';
import { MelhorEnvioProvider } from './providers/melhor-envio.provider';
import { MockShippingProvider } from './providers/mock.provider';
import { QuoteShippingDto } from './dto/quote-shipping.dto';
import type { ShippingItem, ShippingQuoteResult } from './types';

/** Chave da Setting que guarda o CEP de origem do remetente. */
const ORIGIN_CEP_KEY = 'shipping_origin_cep';

/** Chave da Setting com o limite de frete grátis (R$). */
const FREE_THRESHOLD_KEY = 'shipping_free_threshold';

/**
 * Padroniza o CEP em "00000-000". Recusa entradas que não tenham 8 dígitos.
 */
function normalizeCep(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 8) {
    throw new BadRequestException('CEP deve ter 8 dígitos.');
  }
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

/**
 * Regras do cálculo de frete da vitrine.
 *
 * Resolve o CEP de origem (`Setting('shipping_origin_cep')`), busca os
 * produtos da sacola para reaproveitar dimensões cadastradas e delega aos
 * providers configurados. Se o Melhor Envio estiver com token, ele é
 * consultado **primeiro**; o mock entra como complemento/fallback para que
 * a vitrine nunca fique sem opção (ex.: timeout do parceiro).
 */
@Injectable()
export class ShippingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
    private readonly melhorEnvio: MelhorEnvioProvider,
    private readonly mock: MockShippingProvider,
  ) {}

  /**
   * Calcula o frete para a sacola informada.
   *
   * @param dto - CEP destino + itens (produto + quantidade).
   * @throws BadRequestException quando faltam dimensões em algum produto ou
   *         quando o CEP de origem não está configurado.
   */
  async quote(dto: QuoteShippingDto): Promise<ShippingQuoteResult> {
    const origin = await this.getOriginCep();
    const destination = normalizeCep(dto.destinationCep);

    const products = await this.prisma.product.findMany({
      where: { id: { in: dto.items.map((i) => i.productId) } },
      select: {
        id: true,
        name: true,
        price: true,
        weightGrams: true,
        widthCm: true,
        heightCm: true,
        lengthCm: true,
      },
    });

    const items: ShippingItem[] = dto.items.map((line) => {
      const product = products.find((p) => p.id === line.productId);
      if (!product) {
        throw new BadRequestException(
          `Produto ${line.productId} não encontrado.`,
        );
      }
      if (
        !product.weightGrams ||
        !product.widthCm ||
        !product.heightCm ||
        !product.lengthCm
      ) {
        throw new BadRequestException(
          `Produto "${product.name}" não tem dimensões cadastradas. Informe peso, largura, altura e comprimento.`,
        );
      }
      return {
        productId: product.id,
        productName: product.name,
        quantity: line.quantity,
        weightGrams: product.weightGrams,
        widthCm: product.widthCm,
        heightCm: product.heightCm,
        lengthCm: product.lengthCm,
        unitPrice: Number(product.price),
      };
    });

    const collected = [
      ...(this.melhorEnvio.isConfigured()
        ? await this.melhorEnvio.quote(origin, destination, items)
        : []),
    ];

    if (collected.length === 0) {
      collected.push(...(await this.mock.quote(origin, destination, items)));
    }

    const subtotal = items.reduce(
      (sum, i) => sum + i.unitPrice * i.quantity,
      0,
    );
    const freeThreshold = await this.getFreeThreshold();
    const isFreeShipping = freeThreshold > 0 && subtotal >= freeThreshold;

    const options = collected
      .sort((a, b) => a.price - b.price)
      .map((opt) =>
        isFreeShipping
          ? {
              ...opt,
              price: 0,
              notice: `Frete grátis acima de R$ ${freeThreshold.toFixed(2).replace('.', ',')}.`,
            }
          : opt,
      );

    return {
      originCep: origin,
      destinationCep: destination,
      options,
    };
  }

  /**
   * Recebe o payload do webhook do Melhor Envio e cria um evento na
   * timeline do pedido associado.
   *
   * O MEnvio envia `event` e `data.id`/`data.tracking`/`data.status`. Aqui
   * casamos pelo `trackingCode` salvo no pedido. Sem código associado, o
   * evento é descartado silenciosamente (não é erro — pode ser pedido de
   * outro vendedor com webhook compartilhado por engano).
   */
  async handleMelhorEnvioWebhook(body: unknown): Promise<{ ok: true }> {
    const payload =
      (body as {
        event?: string;
        data?: {
          id?: string;
          tracking?: string;
          status?: string;
          location?: string;
        };
      }) ?? {};
    const tracking = payload.data?.tracking ?? payload.data?.id;
    const status = payload.data?.status ?? payload.event;
    if (!tracking || !status) return { ok: true };

    const order = await this.prisma.order.findFirst({
      where: { trackingCode: tracking },
      select: { id: true },
    });
    if (!order) return { ok: true };

    await this.prisma.orderTrackingEvent.create({
      data: {
        orderId: order.id,
        status,
        location: payload.data?.location ?? null,
        isPrimary: false,
      },
    });
    return { ok: true };
  }

  /**
   * Lê o limite de frete grátis das configurações. Zero/inválido = desativado.
   */
  private async getFreeThreshold(): Promise<number> {
    const setting = await this.settings
      .findByKey(FREE_THRESHOLD_KEY)
      .catch(() => null);
    const value =
      typeof setting?.value === 'number'
        ? setting.value
        : typeof setting?.value === 'string'
          ? Number(setting.value)
          : 0;
    return Number.isFinite(value) && value > 0 ? value : 0;
  }

  /**
   * Lê o CEP de origem do `Setting('shipping_origin_cep')`.
   *
   * @throws BadRequestException quando não há configuração.
   */
  private async getOriginCep(): Promise<string> {
    const setting = await this.settings
      .findByKey(ORIGIN_CEP_KEY)
      .catch(() => null);
    const raw = typeof setting?.value === 'string' ? setting.value : '';
    if (!raw) {
      throw new BadRequestException(
        'CEP de origem não configurado. Vá em Configurações para definir.',
      );
    }
    return normalizeCep(raw);
  }
}
