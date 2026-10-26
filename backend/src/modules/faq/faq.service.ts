import { Injectable, NotFoundException } from '@nestjs/common';
import { FaqItem, Prisma } from '@prisma/client';

import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/dto/paginated-result';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { UpsertFaqDto } from './dto/upsert-faq.dto';

/**
 * FAQ editável.
 *
 * Lista paginada para admin; lista filtrada por `isActive` para a vitrine.
 */
@Injectable()
export class FaqService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lista itens de FAQ.
   *
   * @param onlyActive - Quando verdadeiro, filtra apenas ativos (vitrine).
   */
  list(onlyActive = false): Promise<FaqItem[]> {
    return this.prisma.faqItem.findMany({
      where: { ...(onlyActive && { isActive: true }) },
      orderBy: [{ category: 'asc' }, { position: 'asc' }],
    });
  }

  /**
   * Lista paginada para o CMS.
   *
   * @param query - Parâmetros de paginação e busca.
   */
  async listAdmin(
    query: PaginationQueryDto,
  ): Promise<PaginatedResult<FaqItem>> {
    const where: Prisma.FaqItemWhereInput = {
      ...(query.search && {
        OR: [
          {
            question: { contains: query.search, mode: 'insensitive' as const },
          },
          { answer: { contains: query.search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.faqItem.findMany({
        where,
        orderBy: [{ category: 'asc' }, { position: 'asc' }],
        skip: query.skip,
        take: query.limit,
      }),
      this.prisma.faqItem.count({ where }),
    ]);

    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  /**
   * Recupera um item de FAQ pelo ID.
   *
   * @param id - ID do item.
   * @throws NotFoundException quando inexistente.
   */
  async getById(id: string): Promise<FaqItem> {
    const item = await this.prisma.faqItem.findFirst({ where: { id } });
    if (!item) throw new NotFoundException('Item de FAQ não encontrado.');
    return item;
  }

  /**
   * Cria um item de FAQ.
   *
   * @param dto - Dados do item.
   */
  create(dto: UpsertFaqDto): Promise<FaqItem> {
    return this.prisma.faqItem.create({
      data: {
        question: dto.question,
        answer: dto.answer,
        category: dto.category ?? null,
        position: dto.position ?? 0,
        isActive: dto.isActive ?? true,
      },
    });
  }

  /**
   * Atualiza um item de FAQ.
   *
   * @param id  - ID do item.
   * @param dto - Campos a atualizar.
   */
  async update(id: string, dto: UpsertFaqDto): Promise<FaqItem> {
    await this.getById(id);
    return this.prisma.faqItem.update({
      where: { id },
      data: {
        question: dto.question,
        answer: dto.answer,
        category: dto.category,
        position: dto.position,
        isActive: dto.isActive,
      },
    });
  }

  /**
   * Remove um item de FAQ.
   *
   * @param id - ID do item.
   */
  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.prisma.faqItem.delete({ where: { id } }).catch(() => undefined);
  }
}
