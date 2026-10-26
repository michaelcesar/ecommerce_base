import { Injectable, NotFoundException } from '@nestjs/common';
import { Page, PageFooterGroup, Prisma } from '@prisma/client';

import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/dto/paginated-result';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { UpsertPageDto } from './dto/upsert-page.dto';

/**
 * Páginas institucionais editáveis.
 *
 * O slug é único e usado tanto no CMS quanto na rota pública.
 */
@Injectable()
export class PagesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lista todas as páginas (admin) ou só as publicadas (front).
   *
   * @param onlyPublished - Quando verdadeiro, filtra só publicadas.
   */
  list(onlyPublished = false): Promise<Page[]> {
    return this.prisma.page.findMany({
      where: { ...(onlyPublished && { isPublished: true }) },
      orderBy: [{ position: 'asc' }, { title: 'asc' }],
    });
  }

  /**
   * Lista paginada para o CMS (inclui rascunhos).
   *
   * @param query - Parâmetros de paginação e busca.
   */
  async listAdmin(query: PaginationQueryDto): Promise<PaginatedResult<Page>> {
    const where: Prisma.PageWhereInput = {
      ...(query.search && {
        title: { contains: query.search, mode: 'insensitive' as const },
      }),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.page.findMany({
        where,
        orderBy: [{ position: 'asc' }, { title: 'asc' }],
        skip: query.skip,
        take: query.limit,
      }),
      this.prisma.page.count({ where }),
    ]);

    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  /**
   * Recupera uma página pelo slug.
   *
   * @param slug          - Slug da página.
   * @param onlyPublished - Rejeita rascunhos quando verdadeiro.
   * @throws NotFoundException quando não existe ou está oculta.
   */
  async getBySlug(slug: string, onlyPublished = false): Promise<Page> {
    const page = await this.prisma.page.findUnique({
      where: { slug },
    });
    if (!page || (onlyPublished && !page.isPublished)) {
      throw new NotFoundException('Página não encontrada.');
    }
    return page;
  }

  /**
   * Recupera uma página pelo ID.
   *
   * @param id - ID da página.
   * @throws NotFoundException quando não existe.
   */
  async getById(id: string): Promise<Page> {
    const page = await this.prisma.page.findFirst({ where: { id } });
    if (!page) throw new NotFoundException('Página não encontrada.');
    return page;
  }

  /**
   * Cria ou atualiza uma página pelo slug (upsert).
   *
   * @param dto - Dados da página.
   */
  async upsert(dto: UpsertPageDto): Promise<Page> {
    const existing = await this.prisma.page.findFirst({
      where: { slug: dto.slug },
    });

    if (existing) {
      return this.prisma.page.update({ where: { id: existing.id }, data: dto });
    }

    const position = await this.nextPosition(
      dto.footerGroup ?? PageFooterGroup.INSTITUTIONAL,
    );
    return this.prisma.page.create({ data: { ...dto, position } });
  }

  /**
   * Remove uma página.
   *
   * @param id - ID da página.
   */
  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.prisma.page.delete({ where: { id } });
  }

  /**
   * Reordena páginas atribuindo `position = índice` para cada ID da lista.
   *
   * @param ids - IDs na nova ordem desejada.
   */
  async reorder(ids: string[]): Promise<void> {
    await this.prisma.$transaction(
      ids.map((id, position) =>
        this.prisma.page.update({ where: { id }, data: { position } }),
      ),
    );
  }

  private async nextPosition(footerGroup: PageFooterGroup): Promise<number> {
    const last = await this.prisma.page.findFirst({
      where: { footerGroup },
      orderBy: { position: 'desc' },
    });
    return last ? last.position + 1 : 0;
  }
}
