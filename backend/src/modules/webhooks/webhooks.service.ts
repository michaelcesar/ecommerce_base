import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { OutboundWebhook, OutboundWebhookEvent } from '@prisma/client';
import { createHmac, randomBytes } from 'crypto';

import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/dto/paginated-result';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { UpsertWebhookDto } from './dto/upsert-webhook.dto';

/**
 * Webhooks de saída — CRUD admin + dispatcher para integrações.
 *
 * Cada disparo monta um POST JSON com `event`, `data` e `sentAt`, assina o
 * payload com HMAC SHA-256 do `secret` e envia.
 */
@Injectable()
export class WebhooksService {
  private readonly logger = new Logger(WebhooksService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lista webhooks.
   *
   * @param query - Paginação.
   */
  async list(
    query: PaginationQueryDto,
  ): Promise<PaginatedResult<OutboundWebhook>> {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.outboundWebhook.findMany({
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.limit,
      }),
      this.prisma.outboundWebhook.count(),
    ]);
    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  /**
   * Recupera um webhook pelo ID.
   *
   * @param id - ID do webhook.
   * @throws NotFoundException quando inexistente.
   */
  async getById(id: string): Promise<OutboundWebhook> {
    const webhook = await this.prisma.outboundWebhook.findFirst({
      where: { id },
    });
    if (!webhook) throw new NotFoundException('Webhook não encontrado.');
    return webhook;
  }

  /**
   * Cria um webhook.
   *
   * @param dto - Dados do webhook.
   */
  create(dto: UpsertWebhookDto): Promise<OutboundWebhook> {
    return this.prisma.outboundWebhook.create({
      data: {
        label: dto.label,
        url: dto.url,
        event: dto.event,
        secret: dto.secret ?? randomBytes(32).toString('hex'),
        isActive: dto.isActive ?? true,
      },
    });
  }

  /**
   * Atualiza um webhook.
   *
   * @param id  - ID do webhook.
   * @param dto - Campos a atualizar.
   */
  async update(id: string, dto: UpsertWebhookDto): Promise<OutboundWebhook> {
    await this.getById(id);
    return this.prisma.outboundWebhook.update({
      where: { id },
      data: {
        label: dto.label,
        url: dto.url,
        event: dto.event,
        ...(dto.secret && { secret: dto.secret }),
        isActive: dto.isActive,
      },
    });
  }

  /**
   * Remove um webhook.
   *
   * @param id - ID do webhook.
   */
  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.prisma.outboundWebhook
      .delete({ where: { id } })
      .catch(() => undefined);
  }

  /**
   * Dispara o evento para todos os webhooks ativos que assinam este evento.
   *
   * @param event - Tipo de evento.
   * @param data  - Payload do evento.
   */
  async dispatch(event: OutboundWebhookEvent, data: unknown): Promise<void> {
    const hooks = await this.prisma.outboundWebhook.findMany({
      where: { event, isActive: true },
    });

    await Promise.allSettled(
      hooks.map(async (hook) => {
        const body = JSON.stringify({
          event,
          data,
          sentAt: new Date().toISOString(),
        });
        const signature = createHmac('sha256', hook.secret)
          .update(body)
          .digest('hex');

        try {
          const res = await fetch(hook.url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Ecommerce-Signature': signature,
            },
            body,
          });
          this.logger.log(`Webhook [${hook.id}] → ${hook.url}: ${res.status}`);
        } catch (err) {
          this.logger.error(`Webhook [${hook.id}] falhou: ${String(err)}`);
        }
      }),
    );
  }
}
