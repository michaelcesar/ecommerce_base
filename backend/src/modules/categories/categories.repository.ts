import { Injectable } from '@nestjs/common';
import { Category, Prisma } from '@prisma/client';

import { PrismaService } from '../../common/prisma/prisma.service';

/**
 * Repositório de categorias — único ponto de acesso ao Prisma para `Category`.
 *
 * Isola o ORM da regra de negócio (`CategoriesService`).
 */
@Injectable()
export class CategoriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Persiste uma nova categoria.
   *
   * @param data - Dados já validados e normalizados pelo serviço.
   */
  create(data: Prisma.CategoryCreateInput): Promise<Category> {
    return this.prisma.category.create({ data });
  }

  /**
   * Lista categorias paginadas, com filtro textual e contagem de produtos.
   *
   * @param params - Filtro, ordenação e janela de paginação.
   */
  findMany(params: {
    where?: Prisma.CategoryWhereInput;
    skip?: number;
    take?: number;
  }) {
    return this.prisma.category.findMany({
      where: params.where,
      skip: params.skip,
      take: params.take,
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
  }

  /**
   * Conta categorias que satisfazem o filtro.
   *
   * @param where - Filtro adicional.
   */
  count(where?: Prisma.CategoryWhereInput): Promise<number> {
    return this.prisma.category.count({ where });
  }

  /**
   * Busca uma categoria pelo identificador.
   *
   * @param id - Identificador da categoria.
   */
  findById(id: string): Promise<Category | null> {
    return this.prisma.category.findFirst({ where: { id } });
  }

  /**
   * Busca uma categoria pelo slug.
   *
   * @param slug - Slug da categoria.
   */
  findBySlug(slug: string): Promise<Category | null> {
    return this.prisma.category.findUnique({ where: { slug } });
  }

  /**
   * Atualiza uma categoria existente.
   *
   * @param id   - Identificador da categoria.
   * @param data - Campos a atualizar.
   */
  update(id: string, data: Prisma.CategoryUpdateInput): Promise<Category> {
    return this.prisma.category.update({ where: { id }, data });
  }

  /**
   * Remove uma categoria.
   *
   * @param id - Identificador da categoria.
   */
  delete(id: string): Promise<Category> {
    return this.prisma.category.delete({ where: { id } });
  }
}
