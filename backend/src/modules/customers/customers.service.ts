import { Injectable, NotFoundException } from '@nestjs/common';
import { CustomerNote, OrderStatus, Prisma, UserRole } from '@prisma/client';

import {
  buildPaginatedResult,
  PaginatedResult,
} from '../../common/dto/paginated-result';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PrismaService } from '../../common/prisma/prisma.service';

const FULFILLED_STATUSES: OrderStatus[] = [
  OrderStatus.CONFIRMED,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
];

/** Resumo de cliente listado no CMS (mais campos do que `User`). */
export interface CustomerSummary {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  tags: string[];
  createdAt: Date;
  ordersCount: number;
  lifetimeValue: number;
  averageTicket: number;
  lastOrderAt: Date | null;
}

/**
 * CRM leve do CMS — clientes (role CUSTOMER) com LTV e ticket médio.
 *
 * Usa apenas pedidos com status concluído no cálculo de LTV — pedidos
 * cancelados ou abandonados não entram.
 */
@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lista clientes paginados, com KPIs calculados.
   *
   * @param query - Parâmetros de paginação e busca.
   */
  async findAll(
    query: PaginationQueryDto,
  ): Promise<PaginatedResult<CustomerSummary>> {
    const where: Prisma.UserWhereInput = {
      role: UserRole.CUSTOMER,
      ...(query.search && {
        OR: [
          { name: { contains: query.search, mode: 'insensitive' } },
          { email: { contains: query.search, mode: 'insensitive' } },
        ],
      }),
    };

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.limit,
        select: {
          id: true,
          name: true,
          email: true,
          isActive: true,
          tags: true,
          createdAt: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    const stats = await this.prisma.order.groupBy({
      by: ['customerId'],
      where: {
        customerId: { in: users.map((u) => u.id) },
        status: { in: FULFILLED_STATUSES },
      },
      _count: { id: true },
      _sum: { total: true },
      _max: { createdAt: true },
    });

    const statsMap = new Map(
      stats.map((s) => [
        s.customerId,
        {
          ordersCount: s._count.id,
          lifetimeValue: Number(s._sum.total ?? 0),
          lastOrderAt: s._max.createdAt ?? null,
        },
      ]),
    );

    const items: CustomerSummary[] = users.map((u) => {
      const s = statsMap.get(u.id);
      const ordersCount = s?.ordersCount ?? 0;
      const lifetimeValue = s?.lifetimeValue ?? 0;
      return {
        ...u,
        ordersCount,
        lifetimeValue,
        averageTicket: ordersCount > 0 ? lifetimeValue / ordersCount : 0,
        lastOrderAt: s?.lastOrderAt ?? null,
      };
    });

    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  /**
   * Recupera um cliente pelo ID.
   *
   * @param id - ID do cliente.
   * @throws NotFoundException quando não existe ou não é CUSTOMER.
   */
  async findOne(id: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, role: UserRole.CUSTOMER },
    });
    if (!user) throw new NotFoundException('Cliente não encontrado.');
    return user;
  }

  /**
   * Substitui as tags de segmentação do cliente.
   *
   * @param id   - ID do cliente.
   * @param tags - Nova lista de tags.
   */
  async setTags(id: string, tags: string[]) {
    return this.prisma.user.update({ where: { id }, data: { tags } });
  }

  /**
   * Adiciona uma nota interna ao cliente.
   *
   * @param customerId - ID do cliente.
   * @param authorId   - ID do usuário que cria a nota.
   * @param body       - Texto da nota.
   */
  async addNote(
    customerId: string,
    authorId: string,
    body: string,
  ): Promise<CustomerNote> {
    const customer = await this.prisma.user.findUnique({
      where: { id: customerId },
      select: { id: true },
    });
    if (!customer) throw new NotFoundException('Cliente não encontrado.');
    return this.prisma.customerNote.create({
      data: { customerId, authorId, body },
    });
  }

  /**
   * Remove uma nota interna.
   *
   * @param noteId - ID da nota a remover.
   */
  async removeNote(noteId: string): Promise<void> {
    await this.prisma.customerNote.delete({ where: { id: noteId } });
  }
}
