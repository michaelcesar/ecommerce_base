import { Injectable, Logger } from '@nestjs/common';
import { NewsletterSubscriber } from '@prisma/client';

import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/dto/paginated-result';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { BroadcastDto } from './dto/broadcast.dto';
import { SubscribeNewsletterDto } from './dto/subscribe.dto';

/**
 * Newsletter — inscrição pública + listagem/envio admin.
 *
 * Anti-enumeração: `subscribe` é idempotente e não revela se o e-mail já
 * existe (sucesso uniforme). `unsubscribe` também é idempotente.
 */
@Injectable()
export class NewsletterService {
  private readonly logger = new Logger(NewsletterService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  /**
   * Cadastra/reativa um e-mail. Já cadastrado e inativo volta a ser ativo.
   *
   * @param dto - Dados do lead.
   */
  async subscribe(dto: SubscribeNewsletterDto): Promise<NewsletterSubscriber> {
    const email = dto.email.toLowerCase().trim();
    return this.prisma.newsletterSubscriber.upsert({
      where: { email },
      create: { email, name: dto.name ?? null, source: dto.source ?? null },
      update: {
        name: dto.name ?? undefined,
        source: dto.source ?? undefined,
        isActive: true,
        unsubscribedAt: null,
      },
    });
  }

  /**
   * Marca como inativo (preserva histórico).
   *
   * @param email - E-mail a desinscrever.
   */
  async unsubscribe(email: string): Promise<void> {
    await this.prisma.newsletterSubscriber
      .update({
        where: { email: email.toLowerCase().trim() },
        data: { isActive: false, unsubscribedAt: new Date() },
      })
      .catch(() => undefined);
  }

  /**
   * Lista assinantes com paginação.
   *
   * @param query      - Parâmetros de paginação.
   * @param onlyActive - Quando verdadeiro, filtra apenas ativos.
   */
  async list(
    query: PaginationQueryDto,
    onlyActive = true,
  ): Promise<PaginatedResult<NewsletterSubscriber>> {
    const where = { ...(onlyActive && { isActive: true }) };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.newsletterSubscriber.findMany({
        where,
        orderBy: { subscribedAt: 'desc' },
        skip: query.skip,
        take: query.limit,
      }),
      this.prisma.newsletterSubscriber.count({ where }),
    ]);

    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  /**
   * Dispara o broadcast em background para assinantes ativos.
   *
   * @param dto - Assunto + HTML.
   * @returns Total de envios enfileirados.
   */
  async broadcast(dto: BroadcastDto): Promise<{ queued: number }> {
    const subscribers = await this.prisma.newsletterSubscriber.findMany({
      where: { isActive: true },
      select: { email: true, name: true },
    });
    subscribers.forEach((s) => {
      this.mail.fireAndForget({
        to: s.email,
        subject: dto.subject,
        html: dto.html,
      });
    });
    this.logger.log(`Newsletter broadcast: ${subscribers.length} envios.`);
    return { queued: subscribers.length };
  }
}
