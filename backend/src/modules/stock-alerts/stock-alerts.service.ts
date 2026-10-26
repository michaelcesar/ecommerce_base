import { Injectable } from '@nestjs/common';
import { Prisma, StockAlert } from '@prisma/client';

import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/dto/paginated-result';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateStockAlertDto } from './dto/create-stock-alert.dto';

/**
 * Avisos de chegada de variante esgotada.
 *
 * A criação é pública (sem login) — qualquer visitante pode pedir aviso por
 * e-mail. A liberação (envio efetivo) acontece em outro lugar e marca o
 * `notifiedAt`; aqui só persistimos o cadastro e listamos para o admin.
 */
@Injectable()
export class StockAlertsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Registra um aviso de chegada. Idempotente para o mesmo
   * `(email, productId, sizeLabel, colorName)` ainda não notificado.
   *
   * @param dto - Dados do alerta.
   */
  async create(dto: CreateStockAlertDto): Promise<StockAlert> {
    const existing = await this.prisma.stockAlert.findFirst({
      where: {
        email: dto.email,
        productId: dto.productId,
        sizeLabel: dto.sizeLabel,
        colorName: dto.colorName ?? null,
        notifiedAt: null,
      },
    });
    if (existing) return existing;

    return this.prisma.stockAlert.create({
      data: {
        email: dto.email,
        productId: dto.productId,
        sizeLabel: dto.sizeLabel,
        colorName: dto.colorName ?? null,
      },
    });
  }

  /**
   * Lista alertas (admin), com produto incluído.
   *
   * @param query       - Paginação.
   * @param onlyPending - Quando verdadeiro, apenas `notifiedAt: null`.
   */
  async findAll(
    query: PaginationQueryDto,
    onlyPending = true,
  ): Promise<PaginatedResult<StockAlert>> {
    const where: Prisma.StockAlertWhereInput = {
      ...(onlyPending && { notifiedAt: null }),
    };
    const include = {
      product: { select: { id: true, name: true, slug: true } },
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.stockAlert.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include,
        skip: query.skip,
        take: query.limit,
      }),
      this.prisma.stockAlert.count({ where }),
    ]);

    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  /**
   * Marca alertas como notificados.
   *
   * @param ids - IDs dos alertas a marcar.
   */
  async markNotified(ids: string[]): Promise<void> {
    await this.prisma.stockAlert.updateMany({
      where: { id: { in: ids } },
      data: { notifiedAt: new Date() },
    });
  }
}
