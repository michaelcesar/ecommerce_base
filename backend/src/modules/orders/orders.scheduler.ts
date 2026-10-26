import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { OrderStatus } from '@prisma/client';

import type { Env } from '../../config/env.validation';
import { OrdersService } from './orders.service';

/**
 * Agendador de manutenção de pedidos pendentes.
 *
 * A cada hora, varre pedidos em `PENDING_WHATSAPP` cuja janela de reserva
 * estourou (`RESERVATION_TTL_HOURS` no env, padrão 48h) e move cada um para
 * `CANCELLED`. A mudança de status passa pelo {@link OrdersService.update},
 * que aciona `moveStock` e libera o estoque reservado simetricamente — não
 * tocar em `quantity`/`reserved` direto.
 *
 * O TTL é configurável por ambiente porque a "paciência" comercial varia entre
 * lançamentos (em campanhas curtas pode cair para 6h, em coleções permanentes
 * pode subir para 96h).
 */
@Injectable()
export class OrdersScheduler {
  private readonly logger = new Logger(OrdersScheduler.name);

  constructor(
    private readonly ordersService: OrdersService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  @Cron(CronExpression.EVERY_HOUR, {
    name: 'orders-release-stale-reservations',
  })
  async releaseStaleReservations(): Promise<void> {
    const ttlHours = this.config.get('RESERVATION_TTL_HOURS', { infer: true });
    const cutoff = new Date(Date.now() - ttlHours * 60 * 60 * 1000);

    const stale = await this.ordersService.findStalePending(cutoff);
    if (stale.length === 0) return;

    this.logger.log(
      `Liberando ${stale.length} reserva(s) com mais de ${ttlHours}h.`,
    );

    for (const order of stale) {
      try {
        await this.ordersService.update(order.id, {
          status: OrderStatus.CANCELLED,
          notes: [order.notes, `[auto] Reserva expirada após ${ttlHours}h.`]
            .filter(Boolean)
            .join('\n'),
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.logger.warn(
          `Falha ao cancelar reserva expirada do pedido ${order.id}: ${message}`,
        );
      }
    }
  }
}
