import { Injectable, NotFoundException } from '@nestjs/common';
import { Banner } from '@prisma/client';

import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/dto/paginated-result';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';

/**
 * Regras de negócio dos banners promocionais.
 *
 * Por ser uma entidade simples (sem relações), o acesso ao Prisma fica no
 * próprio serviço.
 */
@Injectable()
export class BannersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Cria um banner, posicionando-o no final da lista quando `position` é omitido.
   *
   * @param dto - Dados de criação.
   */
  async create(dto: CreateBannerDto): Promise<Banner> {
    let position = dto.position;
    if (position === undefined) {
      const last = await this.prisma.banner.findFirst({
        orderBy: { position: 'desc' },
        select: { position: true },
      });
      position = last ? last.position + 1 : 0;
    }
    return this.prisma.banner.create({ data: { ...dto, position } });
  }

  /**
   * Reordena os banners aplicando o índice de cada ID como `position`.
   *
   * @param ids - IDs na ordem desejada (índice 0 = topo).
   */
  async reorder(ids: string[]): Promise<Banner[]> {
    await this.prisma.$transaction(
      ids.map((id, index) =>
        this.prisma.banner.update({ where: { id }, data: { position: index } }),
      ),
    );
    return this.prisma.banner.findMany({ orderBy: { position: 'asc' } });
  }

  /**
   * Lista todos os banners para gestão.
   *
   * @param query - Parâmetros de paginação.
   */
  async findAll(query: PaginationQueryDto): Promise<PaginatedResult<Banner>> {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.banner.findMany({
        orderBy: { position: 'asc' },
        skip: query.skip,
        take: query.limit,
      }),
      this.prisma.banner.count(),
    ]);
    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  /** Lista apenas os banners ativos (consumo público da vitrine). */
  findActive(): Promise<Banner[]> {
    return this.prisma.banner.findMany({
      where: { isActive: true },
      orderBy: { position: 'asc' },
    });
  }

  /**
   * Recupera um banner pelo ID.
   *
   * @param id - Identificador do banner.
   * @throws NotFoundException quando inexistente.
   */
  async findOne(id: string): Promise<Banner> {
    const banner = await this.prisma.banner.findFirst({ where: { id } });
    if (!banner) throw new NotFoundException('Banner não encontrado.');
    return banner;
  }

  /**
   * Atualiza um banner.
   *
   * @param id  - Identificador do banner.
   * @param dto - Campos a atualizar.
   */
  async update(id: string, dto: UpdateBannerDto): Promise<Banner> {
    await this.findOne(id);
    return this.prisma.banner.update({ where: { id }, data: dto });
  }

  /**
   * Remove um banner.
   *
   * @param id - Identificador do banner.
   */
  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.banner.delete({ where: { id } });
  }
}
