import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Brand } from '@prisma/client';

import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/dto/paginated-result';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';

/**
 * Regras de negócio das marcas (lookup editável).
 *
 * Garante nome único e expõe a listagem pública para alimentar os chips de
 * marca no formulário de produto.
 */
@Injectable()
export class BrandsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lista todas as marcas em ordem alfabética.
   *
   * @param query - Parâmetros de paginação e busca.
   */
  async findAll(query: PaginationQueryDto): Promise<PaginatedResult<Brand>> {
    const where = {
      ...(query.search && {
        name: { contains: query.search, mode: 'insensitive' as const },
      }),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.brand.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: query.skip,
        take: query.limit,
      }),
      this.prisma.brand.count({ where }),
    ]);

    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  /**
   * Cria uma marca, recusando nome já existente.
   *
   * @param dto - Dados de criação.
   * @throws ConflictException quando já existe marca com o mesmo nome.
   */
  async create(dto: CreateBrandDto): Promise<Brand> {
    await this.assertNameAvailable(dto.name);
    return this.prisma.brand.create({
      data: { name: dto.name, description: dto.description ?? null },
    });
  }

  /**
   * Recupera uma marca pelo identificador.
   *
   * @param id - Identificador da marca.
   * @throws NotFoundException quando inexistente.
   */
  async findOne(id: string): Promise<Brand> {
    const brand = await this.prisma.brand.findFirst({ where: { id } });
    if (!brand) throw new NotFoundException('Marca não encontrada.');
    return brand;
  }

  /**
   * Atualiza uma marca (recusando colisão de nome com outra).
   *
   * @param id  - Identificador da marca.
   * @param dto - Campos a atualizar.
   */
  async update(id: string, dto: UpdateBrandDto): Promise<Brand> {
    await this.findOne(id);
    if (dto.name) await this.assertNameAvailable(dto.name, id);
    return this.prisma.brand.update({ where: { id }, data: dto });
  }

  /**
   * Remove uma marca.
   *
   * @param id - Identificador da marca.
   */
  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.brand.delete({ where: { id } });
  }

  private async assertNameAvailable(
    name: string,
    excludeId?: string,
  ): Promise<void> {
    const existing = await this.prisma.brand.findFirst({
      where: { name, ...(excludeId && { NOT: { id: excludeId } }) },
    });
    if (existing)
      throw new ConflictException('Já existe uma marca com este nome.');
  }
}
