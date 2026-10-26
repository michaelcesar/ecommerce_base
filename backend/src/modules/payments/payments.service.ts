import {
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { Env } from '../../config/env.validation';
import { PrismaService } from '../../common/prisma/prisma.service';

/** Resposta normalizada de uma criação de PIX. */
export interface PixPayment {
  /** ID do pagamento na PSP (para acompanhamento). */
  id: string;
  /** Imagem QR code em base64 (PNG). */
  qrCodeBase64: string;
  /** Código copia-e-cola PIX (EMV BR Code). */
  copyPaste: string;
  /** Validade do código (ISO). */
  expiresAt: string;
  /** Total cobrado (R$). */
  amount: number;
}

interface MPPreferenceResponse {
  id: string;
  point_of_interaction?: {
    transaction_data?: {
      qr_code?: string;
      qr_code_base64?: string;
      ticket_url?: string;
    };
  };
  date_of_expiration?: string;
  transaction_amount?: number;
}

/**
 * Pagamentos PIX via Mercado Pago.
 *
 * O fluxo:
 * 1. Cliente clica "Pagar com PIX" no checkout.
 * 2. Front chama `POST /payments/pix/:orderId` → MP cria um Payment
 *    com `payment_method_id=pix` e devolve `qr_code_base64` + EMV.
 * 3. Front mostra QR e copia-cola; cliente paga.
 * 4. MP chama nosso webhook (POST /payments/mp/webhook); buscamos o
 *    pagamento por id e, se aprovado, movemos o pedido para CONFIRMED.
 *
 * Sem `MP_ACCESS_TOKEN`, qualquer chamada retorna 503 — sinaliza para o
 * front "PIX não disponível, finalize pelo WhatsApp".
 */
@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /** `true` quando o MP está configurado. */
  isPixAvailable(): boolean {
    return Boolean(this.config.get('MP_ACCESS_TOKEN', { infer: true }));
  }

  /**
   * Cria um pagamento PIX para um pedido existente.
   *
   * @param orderId - Pedido a cobrar (precisa estar em PENDING_WHATSAPP).
   */
  async createPix(orderId: string): Promise<PixPayment> {
    const token = this.config.get('MP_ACCESS_TOKEN', { infer: true });
    if (!token) {
      throw new ServiceUnavailableException(
        'PIX não está disponível agora. Finalize pelo WhatsApp.',
      );
    }

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { customer: true },
    });
    if (!order) throw new NotFoundException('Pedido não encontrado.');

    const response = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': order.id,
      },
      body: JSON.stringify({
        transaction_amount: Number(order.total),
        description: `Pedido #${order.id.slice(0, 8).toUpperCase()}`,
        payment_method_id: 'pix',
        payer: {
          email: order.customer?.email ?? 'no-reply@example.com',
          first_name: order.customer?.name?.split(' ')[0] ?? 'Cliente',
        },
        external_reference: order.id,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      this.logger.error(`MP /payments falhou ${response.status}: ${text}`);
      throw new ServiceUnavailableException(
        'Não foi possível gerar o PIX agora.',
      );
    }

    const payment = (await response.json()) as MPPreferenceResponse;
    const td = payment.point_of_interaction?.transaction_data;
    if (!td?.qr_code_base64 || !td.qr_code) {
      throw new ServiceUnavailableException('Resposta do PIX veio incompleta.');
    }

    return {
      id: payment.id,
      qrCodeBase64: td.qr_code_base64,
      copyPaste: td.qr_code,
      expiresAt:
        payment.date_of_expiration ??
        new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      amount: payment.transaction_amount ?? Number(order.total),
    };
  }

  /**
   * Webhook do Mercado Pago. Recebe `topic` e `id`; quando o pagamento é
   * aprovado, marca o pedido como CONFIRMED.
   *
   * @param body - Payload bruto recebido do MP.
   */
  async handleWebhook(body: unknown): Promise<{ ok: true }> {
    const token = this.config.get('MP_ACCESS_TOKEN', { infer: true });
    if (!token) return { ok: true };

    const data = (body as { data?: { id?: string }; type?: string }) ?? {};
    if (data.type !== 'payment' || !data.data?.id) return { ok: true };

    const response = await fetch(
      `https://api.mercadopago.com/v1/payments/${data.data.id}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (!response.ok) return { ok: true };

    const payment = (await response.json()) as {
      status?: string;
      external_reference?: string;
    };
    if (payment.status === 'approved' && payment.external_reference) {
      await this.prisma.order
        .update({
          where: { id: payment.external_reference },
          data: {
            status: 'CONFIRMED',
            notes: '[PIX] Aprovado via Mercado Pago.',
          },
        })
        .catch((error) => {
          this.logger.warn(
            `Falha ao confirmar pedido ${payment.external_reference}: ${
              error instanceof Error ? error.message : String(error)
            }`,
          );
        });
    }
    return { ok: true };
  }
}
