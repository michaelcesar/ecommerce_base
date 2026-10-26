import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Fabric } from '@prisma/client';

import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/dto/paginated-result';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateFabricDto } from './dto/create-fabric.dto';
import { UpdateFabricDto } from './dto/update-fabric.dto';

/**
 * Regras de negócio dos tipos de tecido (lookup editável).
 *
 * Garante nome único e expõe a listagem pública para alimentar as opções de
 * badge no formulário de produto.
 */
@Injectable()
export class FabricsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lista todos os tecidos, ordenados por nome.
   *
   * @param query - Parâmetros de paginação e busca.
   */
  async findAll(query: PaginationQueryDto): Promise<PaginatedResult<Fabric>> {
    const where = {
      ...(query.search && {
        name: { contains: query.search, mode: 'insensitive' as const },
      }),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.fabric.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: query.skip,
        take: query.limit,
      }),
      this.prisma.fabric.count({ where }),
    ]);

    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  /**
   * Cria um tecido, recusando nome já existente.
   *
   * @param dto - Dados de criação.
   * @throws ConflictException quando já existe tecido com o mesmo nome.
   */
  async create(dto: CreateFabricDto): Promise<Fabric> {
    await this.assertNameAvailable(dto.name);
    return this.prisma.fabric.create({
      data: { name: dto.name, description: dto.description ?? null },
    });
  }

  /**
   * Recupera um tecido pelo identificador.
   *
   * @param id - Identificador do tecido.
   * @throws NotFoundException quando inexistente.
   */
  async findOne(id: string): Promise<Fabric> {
    const fabric = await this.prisma.fabric.findFirst({ where: { id } });
    if (!fabric) throw new NotFoundException('Tecido não encontrado.');
    return fabric;
  }

  /**
   * Atualiza um tecido (recusando colisão de nome com outro).
   *
   * @param id  - Identificador do tecido.
   * @param dto - Campos a atualizar.
   */
  async update(id: string, dto: UpdateFabricDto): Promise<Fabric> {
    await this.findOne(id);
    if (dto.name) await this.assertNameAvailable(dto.name, id);
    return this.prisma.fabric.update({ where: { id }, data: dto });
  }

  /**
   * Remove um tecido.
   *
   * @param id - Identificador do tecido.
   */
  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.fabric.delete({ where: { id } });
  }

  private async assertNameAvailable(
    name: string,
    excludeId?: string,
  ): Promise<void> {
    const existing = await this.prisma.fabric.findFirst({
      where: { name, ...(excludeId && { NOT: { id: excludeId } }) },
    });
    if (existing)
      throw new ConflictException('Já existe um tecido com este nome.');
  }
}
