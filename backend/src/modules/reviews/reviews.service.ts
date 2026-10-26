import { Injectable, NotFoundException } from '@nestjs/common';
import { Review, ReviewStatus } from '@prisma/client';

import { buildPaginatedResult } from '../../common/dto/paginated-result';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { ModerateReviewDto } from './dto/moderate-review.dto';

/**
 * Resumo agregado de avaliações de um produto.
 *
 * Usado pela ficha de produto para mostrar a média e a distribuição por
 * estrela sem precisar carregar todas as reviews.
 */
export interface ProductReviewSummary {
  total: number;
  average: number;
  buckets: Record<1 | 2 | 3 | 4 | 5, number>;
}

/**
 * Serviço de avaliações de produtos.
 *
 * Fluxo de moderação: nasce em PENDING; admin aprova ou rejeita. Apenas
 * avaliações APPROVED aparecem na vitrine.
 */
@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Cria uma avaliação em estado PENDING.
   *
   * @param dto        - Dados validados.
   * @param customerId - Id do cliente autenticado, ou undefined em convidado.
   */
  create(dto: CreateReviewDto, customerId?: string): Promise<Review> {
    return this.prisma.review.create({
      data: {
        productId: dto.productId,
        customerId: customerId ?? null,
        rating: dto.rating,
        body: dto.body,
        authorName: dto.authorName,
        status: ReviewStatus.PENDING,
      },
    });
  }

  /**
   * Lista reviews aprovadas de um produto (vitrine).
   *
   * @param productId - ID do produto.
   */
  listApproved(productId: string): Promise<Review[]> {
    return this.prisma.review.findMany({
      where: { productId, status: ReviewStatus.APPROVED },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Resumo agregado de avaliações aprovadas de um produto.
   *
   * @param productId - ID do produto.
   */
  async summary(productId: string): Promise<ProductReviewSummary> {
    const items = await this.prisma.review.findMany({
      where: { productId, status: ReviewStatus.APPROVED },
      select: { rating: true },
    });
    const buckets: ProductReviewSummary['buckets'] = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };
    items.forEach((i) => {
      buckets[i.rating as 1 | 2 | 3 | 4 | 5] += 1;
    });
    const total = items.length;
    const average = total
      ? Number((items.reduce((s, i) => s + i.rating, 0) / total).toFixed(2))
      : 0;
    return { total, average, buckets };
  }

  /**
   * Lista reviews para moderação admin.
   *
   * @param query  - Paginação.
   * @param status - Filtrar por status.
   */
  async listAdmin(query: PaginationQueryDto, status?: ReviewStatus) {
    const where = { ...(status && { status }) };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.limit,
        include: { product: { select: { id: true, name: true, slug: true } } },
      }),
      this.prisma.review.count({ where }),
    ]);
    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  /**
   * Modera uma avaliação (aprovar / rejeitar).
   *
   * @param id  - ID da review.
   * @param dto - Novo status.
   * @throws NotFoundException quando inexistente.
   */
  async moderate(id: string, dto: ModerateReviewDto): Promise<Review> {
    const review = await this.prisma.review.findFirst({ where: { id } });
    if (!review) throw new NotFoundException('Avaliação não encontrada.');
    return this.prisma.review.update({
      where: { id },
      data: { status: dto.status },
    });
  }

  /**
   * Remove uma avaliação.
   *
   * @param id - ID da review.
   */
  async remove(id: string): Promise<void> {
    const review = await this.prisma.review.findFirst({ where: { id } });
    if (!review) throw new NotFoundException('Avaliação não encontrada.');
    await this.prisma.review.delete({ where: { id } });
  }
}
