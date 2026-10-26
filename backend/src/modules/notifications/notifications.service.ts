import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OrderStatus, ReviewStatus } from '@prisma/client';

import type { Env } from '../../config/env.validation';
import { PrismaService } from '../../common/prisma/prisma.service';

/** Limite default de estoque considerado crítico. */
const LOW_STOCK_THRESHOLD = 3;

/** Tipos de notificação exibidos no sino do CMS. */
export type AdminNotificationKind =
  | 'order_pending'
  | 'order_expiring'
  | 'stock_critical'
  | 'review_pending'
  | 'stock_alert_pending';

export interface AdminNotification {
  kind: AdminNotificationKind;
  label: string;
  count: number;
  href: string;
}

/**
 * Resumo das notificações administrativas exibidas no sino do CMS.
 *
 * Não há entidade persistida — é só agregação em tempo real. Cada item
 * traz `count` e um `href` para a tela do CMS já filtrada.
 */
@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /**
   * Calcula todas as notificações ativas, com contagem.
   */
  async summary(): Promise<AdminNotification[]> {
    const ttlHours = this.config.get('RESERVATION_TTL_HOURS', { infer: true });
    const expiringCutoff = new Date(
      Date.now() - ttlHours * 60 * 60 * 1000 * 0.8,
    );

    const [pending, expiring, critical, pendingReviews, stockAlerts] =
      await Promise.all([
        this.prisma.order.count({
          where: { status: OrderStatus.PENDING_WHATSAPP },
        }),
        this.prisma.order.count({
          where: {
            status: OrderStatus.PENDING_WHATSAPP,
            createdAt: { lt: expiringCutoff },
          },
        }),
        this.prisma.$queryRaw<{ count: number }[]>`
          SELECT COUNT(*)::int AS count
          FROM product_variants
          WHERE quantity - reserved <= ${LOW_STOCK_THRESHOLD}
        `,
        this.prisma.review.count({ where: { status: ReviewStatus.PENDING } }),
        this.prisma.stockAlert.count({ where: { notifiedAt: null } }),
      ]);

    const out: AdminNotification[] = [];
    if (pending > 0)
      out.push({
        kind: 'order_pending',
        label: 'Pedidos aguardando WhatsApp',
        count: pending,
        href: '/admin/pedidos?status=PENDING_WHATSAPP',
      });
    if (expiring > 0)
      out.push({
        kind: 'order_expiring',
        label: 'Reservas perto de expirar',
        count: expiring,
        href: '/admin/pedidos?status=PENDING_WHATSAPP',
      });
    const criticalCount = Number(critical[0]?.count ?? 0);
    if (criticalCount > 0)
      out.push({
        kind: 'stock_critical',
        label: 'Variantes com estoque crítico',
        count: criticalCount,
        href: '/admin/relatorios',
      });
    if (pendingReviews > 0)
      out.push({
        kind: 'review_pending',
        label: 'Avaliações aguardando moderação',
        count: pendingReviews,
        href: '/admin/reviews',
      });
    if (stockAlerts > 0)
      out.push({
        kind: 'stock_alert_pending',
        label: 'Avisos de chegada pendentes',
        count: stockAlerts,
        href: '/admin/estoque/ajustes',
      });
    return out;
  }
}
