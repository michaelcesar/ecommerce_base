import { Injectable, NotFoundException } from '@nestjs/common';
import { Category, Prisma } from '@prisma/client';

import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import {
  buildPaginatedResult,
  PaginatedResult,
} from '../../common/dto/paginated-result';
import { slugify } from '../../common/utils/slugify';

import { CategoriesRepository } from './categories.repository';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

/**
 * Regras de negócio das categorias.
 *
 * Concentra a derivação de slug, a paginação/busca e as validações de
 * existência, mantendo o controlador fino e o repositório livre de regras.
 */
@Injectable()
export class CategoriesService {
  constructor(private readonly repository: CategoriesRepository) {}

  /**
   * Cria uma categoria, derivando o slug do nome quando não informado.
   *
   * @param dto - Dados de criação.
   * @returns Categoria criada.
   */
  create(dto: CreateCategoryDto): Promise<Category> {
    return this.repository.create({
      name: dto.name,
      slug: dto.slug ? slugify(dto.slug) : slugify(dto.name),
      description: dto.description,
      bannerUrl: dto.bannerUrl,
    });
  }

  /**
   * Lista categorias paginadas, com busca por nome.
   *
   * @param query - Parâmetros de paginação e busca.
   * @returns Resultado paginado de categorias.
   */
  async findAll(query: PaginationQueryDto): Promise<PaginatedResult<Category>> {
    const where: Prisma.CategoryWhereInput = query.search
      ? { name: { contains: query.search, mode: 'insensitive' } }
      : {};

    const [items, total] = await Promise.all([
      this.repository.findMany({ where, skip: query.skip, take: query.limit }),
      this.repository.count(where),
    ]);

    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  /**
   * Recupera uma categoria pelo identificador.
   *
   * @param id - Identificador da categoria.
   * @returns Categoria encontrada.
   * @throws NotFoundException quando inexistente.
   */
  async findOne(id: string): Promise<Category> {
    const category = await this.repository.findById(id);
    if (!category) {
      throw new NotFoundException('Categoria não encontrada.');
    }
    return category;
  }

  /**
   * Atualiza uma categoria, reprocessando o slug se nome/slug mudarem.
   *
   * @param id  - Identificador da categoria.
   * @param dto - Campos a atualizar.
   * @returns Categoria atualizada.
   */
  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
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
    });
  }

  /**
   * Remove uma categoria.
   *
   * @param id - Identificador da categoria.
   */
  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.repository.delete(id);
  }
}
