import { Injectable } from '@nestjs/common';
import { AuditLog, Prisma } from '@prisma/client';

import {
  buildPaginatedResult,
  PaginatedResult,
} from '../../common/dto/paginated-result';
import { PrismaService } from '../../common/prisma/prisma.service';

interface RecordParams {
  authorId?: string | null;
  action: string;
  entity?: string;
  entityId?: string;
  data?: unknown;
  ip?: string;
  userAgent?: string;
}

/**
 * Persistência do audit log.
 *
 * O `AuditInterceptor` chama `record` em toda mutação administrativa. As
 * leituras (listagem) ficam para a tela do CMS.
 */
@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  /** @param params - Parâmetros do evento a registrar. */
  record(params: RecordParams): Promise<AuditLog> {
    return this.prisma.auditLog.create({
      data: {
        authorId: params.authorId ?? null,
        action: params.action,
        entity: params.entity ?? null,
        entityId: params.entityId ?? null,
        data: (params.data ?? null) as Prisma.InputJsonValue,
        ip: params.ip ?? null,
        userAgent: params.userAgent ?? null,
      },
    });
  }

  /** Lista paginada para o CMS. */
  async list(params: {
    page?: number;
    limit?: number;
    entity?: string;
    authorId?: string;
  }): Promise<PaginatedResult<AuditLog>> {
    const page = params.page ?? 1;
    const limit = params.limit ?? 50;
    const where: Prisma.AuditLogWhereInput = {
      ...(params.entity && { entity: params.entity }),
      ...(params.authorId && { authorId: params.authorId }),
    };
    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { author: { select: { id: true, name: true, email: true } } },
      }),
      this.prisma.auditLog.count({ where }),
    ]);
    return buildPaginatedResult(items, total, page, limit);
  }
}
