import { Injectable, NotFoundException } from '@nestjs/common';
import { Collection, Prisma } from '@prisma/client';

import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import {
  buildPaginatedResult,
  PaginatedResult,
} from '../../common/dto/paginated-result';
import { slugify } from '../../common/utils/slugify';

import { CollectionsRepository } from './collections.repository';
import { CreateCollectionDto } from './dto/create-collection.dto';
import { UpdateCollectionDto } from './dto/update-collection.dto';

/**
 * Regras de negócio das coleções (derivação de slug, paginação, existência).
 */
@Injectable()
export class CollectionsService {
  constructor(private readonly repository: CollectionsRepository) {}

  /**
   * Cria uma coleção, derivando o slug quando ausente.
   *
   * @param dto - Dados de criação.
   * @returns Coleção criada.
   */
  create(dto: CreateCollectionDto): Promise<Collection> {
    return this.repository.create({
      name: dto.name,
      slug: dto.slug ? slugify(dto.slug) : slugify(dto.name),
      description: dto.description,
      bannerUrl: dto.bannerUrl,
      isFeatured: dto.isFeatured ?? false,
    });
  }

  /**
   * Lista coleções paginadas, com busca por nome.
   *
   * @param query - Paginação e busca.
   * @returns Resultado paginado de coleções.
   */
  async findAll(
    query: PaginationQueryDto,
  ): Promise<PaginatedResult<Collection>> {
    const where: Prisma.CollectionWhereInput = query.search
      ? { name: { contains: query.search, mode: 'insensitive' } }
      : {};

    const [items, total] = await Promise.all([
      this.repository.findMany({ where, skip: query.skip, take: query.limit }),
      this.repository.count(where),
    ]);

    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  /**
   * Recupera uma coleção pelo identificador.
   *
   * @param id - Identificador da coleção.
   * @returns Coleção encontrada.
   * @throws NotFoundException quando inexistente.
   */
  async findOne(id: string): Promise<Collection> {
    const collection = await this.repository.findById(id);
    if (!collection) {
      throw new NotFoundException('Coleção não encontrada.');
    }
    return collection;
  }

  /**
   * Atualiza uma coleção, reprocessando o slug se nome/slug mudarem.
   *
   * @param id  - Identificador da coleção.
   * @param dto - Campos a atualizar.
   * @returns Coleção atualizada.
   */
  async update(id: string, dto: UpdateCollectionDto): Promise<Collection> {
    await this.findOne(id);

    const slug =
      dto.slug !== undefined
        ? slugify(dto.slug)
        : dto.name !== undefined
          ? slugify(dto.name)
          : undefined;

    return this.repository.update(id, {
      name: dto.name,
      slug,
      description: dto.description,
      bannerUrl: dto.bannerUrl,
      isFeatured: dto.isFeatured,
    });
  }

  /**
   * Remove uma coleção.
   *
   * @param id - Identificador da coleção.
   */
  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.repository.delete(id);
  }
}
