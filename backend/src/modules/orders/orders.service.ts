import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrderStatus, Prisma, StockMovementKind } from '@prisma/client';

import { ConfigService } from '@nestjs/config';

import type { Env } from '../../config/env.validation';
import { buildPaginatedResult } from '../../common/dto/paginated-result';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CouponsService } from '../coupons/coupons.service';
import { MailService } from '../mail/mail.service';
import { orderCreatedEmail, orderStatusEmail } from '../mail/templates';
import { StockMovementsService } from '../stock-movements/stock-movements.service';
import { WebhooksService } from '../webhooks/webhooks.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

/** Inclui itens e dados resumidos do cliente em todas as consultas. */
const orderInclude = {
  items: true,
  customer: { select: { id: true, name: true, email: true } },
} as const;

/**
 * Posse de estoque por status do pedido:
 * - `PENDING_WHATSAPP` mantém estoque **reservado** (`reserved`);
 * - `CONFIRMED`/`PROCESSING`/`SHIPPED`/`DELIVERED` mantêm **baixa física**
 *   (`quantity`);
 * - `CANCELLED` (e o estado "inexistente" antes de criar) não mantém nada.
 *
 * A movimentação entre estados libera a posse antiga e aplica a nova
 * ({@link OrdersService.moveStock}), de forma simétrica e idempotente.
 */
const DEDUCTED_STATUSES = new Set<OrderStatus>([
  OrderStatus.CONFIRMED,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
]);

/** Verdadeiro quando o status segura estoque reservado. */
const holdsReserved = (status: OrderStatus | null) =>
  status === OrderStatus.PENDING_WHATSAPP;

/** Verdadeiro quando o status segura baixa física de estoque. */
const holdsDeducted = (status: OrderStatus | null) =>
  status !== null && DEDUCTED_STATUSES.has(status);

/** Verdadeiro quando o status segura estoque (reservado ou baixado). */
const holdsStock = (status: OrderStatus | null) =>
  holdsReserved(status) || holdsDeducted(status);

/** Rótulo padronizado de cada status para o feed de rastreio do cliente. */
const STATUS_TRACKING_LABEL: Record<OrderStatus, string> = {
  PENDING_WHATSAPP: 'Pedido recebido — aguardando confirmação via WhatsApp',
  CONFIRMED: 'Pedido confirmado',
  PROCESSING: 'Em produção / separação',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado',
};

/**
 * Mapeia a transição de posse de estoque para a "categoria" da auditoria.
 *
 * Retorna `null` para transições neutras (mesmo grupo de posse) ou que não
 * geram movimentação de fato (ex.: `CANCELLED → CANCELLED`).
 *
 * @param prev - Status anterior.
 * @param next - Novo status.
 */
function inferMovementKind(
  prev: OrderStatus | null,
  next: OrderStatus,
): StockMovementKind | null {
  if (prev === next) return null;
  const prevHasReserved = holdsReserved(prev);
  const prevHasDeducted = holdsDeducted(prev);
  const nextHasReserved = holdsReserved(next);
  const nextHasDeducted = holdsDeducted(next);

  if (!prevHasReserved && nextHasReserved)
    return StockMovementKind.ORDER_RESERVED;
  if (prevHasReserved && !nextHasReserved && !nextHasDeducted)
    return StockMovementKind.ORDER_RELEASED;
  if (!prevHasDeducted && nextHasDeducted)
    return StockMovementKind.ORDER_DEDUCTED;
  if (prevHasDeducted && !nextHasDeducted)
    return StockMovementKind.ORDER_RETURNED;
  return null;
}

/** Item mínimo para movimentação de estoque (variante via rótulos). */
interface StockItem {
  productId: string;
  productName: string;
  sizeLabel: string;
  colorName?: string | null;
  quantity: number;
}

/**
 * Regras de negócio de pedidos.
 *
 * Expõe operações públicas (criação, visualização do cliente) e operações
 * administrativas (listagem completa, atualização de status/rastreio).
 */
@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly couponsService: CouponsService,
    private readonly stockMovementsService: StockMovementsService,
    private readonly mail: MailService,
    private readonly config: ConfigService<Env, true>,
    private readonly webhooks: WebhooksService,
  ) {}

  /**
   * Cria um novo pedido e **reserva** o estoque das variantes.
   *
   * O pedido nasce em `PENDING_WHATSAPP`, que segura estoque reservado: para
   * cada item, valida a disponibilidade (`quantity - reserved`) e incrementa
   * `reserved`. Se faltar estoque, recusa com {@link ConflictException} e o
   * pedido não é criado — fechando a janela de corrida já no checkout (e não só
   * na confirmação). Tudo em uma transação.
   *
   * @param dto        - Itens do pedido.
   * @param customerId - ID do cliente autenticado, ou undefined para convidado.
   * @throws ConflictException Quando não há estoque disponível para reservar.
   */
  async create(dto: CreateOrderDto, customerId?: string) {
    const subtotal = dto.items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );

    let couponId: string | null = null;
    let discount = 0;
    let total = subtotal;
    if (dto.couponCode) {
      const validation = await this.couponsService.validate(
        dto.couponCode,
        subtotal,
      );
      if (!validation.accepted) {
        throw new BadRequestException(validation.reason ?? 'Cupom inválido.');
      }
      couponId = validation.coupon?.id ?? null;
      discount = validation.discount ?? 0;
      total = validation.total ?? subtotal;
    }

    const shippingPrice = dto.shipping?.price ?? 0;
    total += shippingPrice;

    return this.prisma.$transaction(async (tx) => {
      await this.moveStock(tx, dto.items, null, OrderStatus.PENDING_WHATSAPP);

      const createdRef = await tx.order.create({
        data: {
          customerId: customerId ?? null,
          subtotal: new Prisma.Decimal(subtotal),
          discount: discount ? new Prisma.Decimal(discount) : null,
          total: new Prisma.Decimal(total),
          couponId,
          shippingCep: dto.shipping?.cep ?? null,
          shippingCarrier: dto.shipping?.carrier ?? null,
          shippingService: dto.shipping?.service ?? null,
          shippingPrice: dto.shipping
            ? new Prisma.Decimal(dto.shipping.price)
            : null,
          shippingDeadline: dto.shipping?.deadlineDays ?? null,
          utmSource: dto.utm?.source ?? null,
          utmMedium: dto.utm?.medium ?? null,
          utmCampaign: dto.utm?.campaign ?? null,
          utmContent: dto.utm?.content ?? null,
          utmTerm: dto.utm?.term ?? null,
          items: {
            create: dto.items.map((item) => ({
              productId: item.productId,
              productName: item.productName,
              sizeLabel: item.sizeLabel,
              colorName: item.colorName ?? null,
              quantity: item.quantity,
              unitPrice: new Prisma.Decimal(item.unitPrice),
            })),
          },
        },
        include: orderInclude,
      });

      await this.stockMovementsService.logOrderMovements(
        tx,
        createdRef.id,
        dto.items
          .filter((i) => i.colorName)
          .map((i) => ({
            productId: i.productId,
            sizeLabel: i.sizeLabel,
            colorName: i.colorName,
            kind: StockMovementKind.ORDER_RESERVED,
            delta: i.quantity,
          })),
      );

      await tx.orderTrackingEvent.create({
        data: {
          orderId: createdRef.id,
          status: STATUS_TRACKING_LABEL[OrderStatus.PENDING_WHATSAPP],
          isPrimary: true,
        },
      });

      const finalOrder = await tx.order.findUniqueOrThrow({
        where: { id: createdRef.id },
        include: orderInclude,
      });

      if (finalOrder.customer?.email) {
        const composed = orderCreatedEmail({
          name: finalOrder.customer.name,
          orderId: finalOrder.id,
          total: Number(finalOrder.total),
          storeUrl: this.config.get('STORE_URL', { infer: true }),
        });
        this.mail.fireAndForget({
          to: finalOrder.customer.email,
          ...composed,
        });
      }

      void this.webhooks.dispatch('order_created', {
        id: finalOrder.id,
        total: Number(finalOrder.total),
        items: finalOrder.items.length,
        customer: finalOrder.customer
          ? { id: finalOrder.customer.id, email: finalOrder.customer.email }
          : null,
      });

      return finalOrder;
    });
  }

  /**
   * Lista todos os pedidos (admin) com paginação e filtro de status.
   *
   * @param query - Paginação e filtro de status.
   */
  async findAll(query: {
    page?: number;
    limit?: number;
    status?: OrderStatus;
  }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.OrderWhereInput = {
      ...(query.status && { status: query.status }),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        include: orderInclude,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.order.count({ where }),
    ]);

    return buildPaginatedResult(items, total, page, limit);
  }

  /**
   * Detalha um pedido pelo ID.
   *
   * @param id         - ID do pedido.
   * @param customerId - Quando fornecido, restringe ao dono do pedido.
   * @throws NotFoundException quando o pedido não existe.
   */
  async findOne(id: string, customerId?: string) {
    const order = await this.prisma.order.findFirst({
      where: { id },
      include: orderInclude,
    });

    if (!order) throw new NotFoundException('Pedido não encontrado.');
    if (customerId && order.customerId !== customerId) {
      throw new NotFoundException('Pedido não encontrado.');
    }

    return order;
  }

  /**
   * Atualiza status, código de rastreio e observações (admin), ajustando o
   * estoque conforme a transição de posse:
   * - `PENDING_WHATSAPP → CONFIRMED`: converte reserva em baixa física
   *   (`reserved -=`, `quantity -=`);
   * - `PENDING_WHATSAPP → CANCELLED`: libera a reserva (`reserved -=`);
   * - estado com baixa → `CANCELLED`: devolve o físico (`quantity +=`);
   * - de `CANCELLED` para um estado com posse: revalida disponibilidade e
   *   reaplica (recusa com {@link ConflictException} se faltar);
   * - entre status do mesmo grupo (ex.: `CONFIRMED → SHIPPED`): sem movimento.
   *
   * Tudo em uma transação junto com a atualização do pedido.
   *
   * @param id  - ID do pedido.
   * @param dto - Campos a atualizar.
   * @throws ConflictException Quando uma reaplicação de posse não tem estoque.
   */
  async update(id: string, dto: UpdateOrderDto) {
    const existing = await this.findOne(id);
    const nextStatus = dto.status ?? existing.status;

    const data: Prisma.OrderUpdateInput = {
      ...(dto.status !== undefined && { status: dto.status }),
      ...(dto.trackingCode !== undefined && { trackingCode: dto.trackingCode }),
      ...(dto.notes !== undefined && { notes: dto.notes }),
    };

    if (nextStatus === existing.status) {
      return this.prisma.order.update({
        where: { id },
        data,
        include: orderInclude,
      });
    }

    return this.prisma.$transaction(async (tx) => {
      await this.moveStock(
        tx,
        existing.items,
        existing.status,
        nextStatus,
        existing.id,
      );

      const becomesConfirmed =
        existing.status === OrderStatus.PENDING_WHATSAPP &&
        nextStatus === OrderStatus.CONFIRMED &&
        existing.couponId;
      if (becomesConfirmed && existing.couponId) {
        await this.couponsService.incrementUsage(tx, existing.couponId);
      }

      if (dto.status && dto.status !== existing.status) {
        await tx.orderTrackingEvent.create({
          data: {
            orderId: id,
            status: STATUS_TRACKING_LABEL[dto.status],
            isPrimary: true,
          },
        });
      }

      const updated = await tx.order.update({
        where: { id },
        data,
        include: orderInclude,
      });

      if (
        dto.status &&
        dto.status !== existing.status &&
        updated.customer?.email
      ) {
        const composed = orderStatusEmail({
          name: updated.customer.name,
          orderId: updated.id,
          statusLabel: STATUS_TRACKING_LABEL[dto.status],
          storeUrl: this.config.get('STORE_URL', { infer: true }),
        });
        this.mail.fireAndForget({
          to: updated.customer.email,
          ...composed,
        });
      }

      if (dto.status && dto.status !== existing.status) {
        const event =
          dto.status === OrderStatus.CONFIRMED
            ? 'order_confirmed'
            : dto.status === OrderStatus.CANCELLED
              ? 'order_cancelled'
              : 'order_status_changed';
        void this.webhooks.dispatch(event, {
          id: updated.id,
          status: dto.status,
          previous: existing.status,
        });
      }

      return updated;
    });
  }

  /**
   * Linha do tempo de rastreio (mais antigo → mais recente) para um pedido.
   *
   * @param id - ID do pedido.
   */
  listTracking(id: string) {
    return this.prisma.orderTrackingEvent.findMany({
      where: { orderId: id },
      orderBy: { occurredAt: 'asc' },
      include: { author: { select: { id: true, name: true } } },
    });
  }

  /**
   * Adiciona um evento manual de rastreio. Apenas admin/editor.
   *
   * @param orderId  - Pedido.
   * @param data     - Evento.
   * @param authorId - ID do admin que registrou.
   */
  addTrackingEvent(
    orderId: string,
    data: {
      status: string;
      description?: string;
      location?: string;
      isPrimary?: boolean;
      occurredAt?: Date;
    },
    authorId: string,
  ) {
    return this.prisma.orderTrackingEvent.create({
      data: {
        orderId,
        status: data.status,
        description: data.description ?? null,
        location: data.location ?? null,
        isPrimary: data.isPrimary ?? false,
        occurredAt: data.occurredAt ?? new Date(),
        authorId,
      },
    });
  }

  /**
   * Lista os pedidos de um cliente autenticado.
   *
   * @param customerId - ID do cliente.
   */
  findByCustomer(customerId: string) {
    return this.prisma.order.findMany({
      where: { customerId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Lista pedidos em `PENDING_WHATSAPP` criados antes do `cutoff`.
   *
   * Consumido pelo agendador para liberar reservas estagnadas (TTL).
   *
   * @param cutoff - Limite no tempo; pedidos com `createdAt < cutoff` retornam.
   */
  findStalePending(cutoff: Date) {
    return this.prisma.order.findMany({
      where: {
        status: OrderStatus.PENDING_WHATSAPP,
        createdAt: { lt: cutoff },
      },
      include: orderInclude,
      orderBy: { createdAt: 'asc' },
    });
  }

  /**
   * Move o estoque das variantes ao mudar a posse de um pedido (`prev → next`).
   *
   * Libera a posse anterior (devolve reserva ou físico) e aplica a nova,
   * tudo por variante (casada via `productId` + rótulo do tamanho + nome da
   * cor). Quando o pedido passa de "sem posse" para "com posse" (ex.: criação
   * ou reativação de cancelado), valida a disponibilidade
   * (`quantity - reserved`) e recusa com {@link ConflictException} se faltar.
   * Itens sem cor são ignorados (não há variante a movimentar).
   *
   * @param tx      - Cliente transacional do Prisma.
   * @param items   - Itens do pedido (snapshot).
   * @param prev    - Status anterior (ou `null` na criação).
   * @param next    - Novo status.
   * @param orderId - ID do pedido (para auditoria de movimentações).
   */
  private async moveStock(
    tx: Prisma.TransactionClient,
    items: StockItem[],
    prev: OrderStatus | null,
    next: OrderStatus,
    orderId?: string,
  ): Promise<void> {
    if (prev === next) return;

    const needsCheck = !holdsStock(prev) && holdsStock(next);
    const audit: {
      productId: string;
      sizeLabel: string;
      colorName?: string | null;
      delta: number;
      kind: StockMovementKind;
    }[] = [];

    for (const item of items) {
      if (!item.colorName) continue;

      const where = {
        size: { productId: item.productId, label: item.sizeLabel },
        color: { productId: item.productId, name: item.colorName },
      };

      if (needsCheck) {
        const variant = await tx.productVariant.findFirst({
          where,
          select: { quantity: true, reserved: true },
        });
        const available = (variant?.quantity ?? 0) - (variant?.reserved ?? 0);
        if (available < item.quantity) {
          throw new ConflictException(
            `Estoque insuficiente para "${item.productName}" (${item.sizeLabel} / ${item.colorName}): ` +
              `${available} disponível(is), ${item.quantity} solicitado(s).`,
          );
        }
      }

      const q = item.quantity;
      const qtyDelta =
        (holdsDeducted(next) ? -q : 0) + (holdsDeducted(prev) ? q : 0);
      const resDelta =
        (holdsReserved(next) ? q : 0) + (holdsReserved(prev) ? -q : 0);

      if (qtyDelta === 0 && resDelta === 0) continue;

      await tx.productVariant.updateMany({
        where,
        data: {
          ...(qtyDelta !== 0 && {
            quantity:
              qtyDelta > 0 ? { increment: qtyDelta } : { decrement: -qtyDelta },
          }),
          ...(resDelta !== 0 && {
            reserved:
              resDelta > 0 ? { increment: resDelta } : { decrement: -resDelta },
          }),
        },
      });

      if (orderId) {
        const kind = inferMovementKind(prev, next);
        if (kind) {
          audit.push({
            productId: item.productId,
            sizeLabel: item.sizeLabel,
            colorName: item.colorName,
            delta: qtyDelta || resDelta,
            kind,
          });
        }
      }
    }

    if (orderId && audit.length) {
      await this.stockMovementsService.logOrderMovements(tx, orderId, audit);
    }
  }
}
