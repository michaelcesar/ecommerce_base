import { Injectable } from '@nestjs/common';
import { Collection, Prisma } from '@prisma/client';

import { PrismaService } from '../../common/prisma/prisma.service';

/**
 * Repositório de coleções — único ponto de acesso ao Prisma para `Collection`.
 */
@Injectable()
export class CollectionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Persiste uma nova coleção.
   *
   * @param data - Dados normalizados pelo serviço.
   */
  create(data: Prisma.CollectionCreateInput): Promise<Collection> {
    return this.prisma.collection.create({ data });
  }

  /**
   * Lista coleções paginadas, com filtro e contagem de produtos.
   *
   * @param params - Filtro, ordenação e janela de paginação.
   */
  findMany(params: {
    where?: Prisma.CollectionWhereInput;
    skip?: number;
    take?: number;
  }) {
    return this.prisma.collection.findMany({
      where: params.where,
      skip: params.skip,
      take: params.take,
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      include: { _count: { select: { products: true } } },
    });
  }

  /**
   * Conta coleções que satisfazem o filtro.
   *
   * @param where - Filtro adicional.
   */
  count(where?: Prisma.CollectionWhereInput): Promise<number> {
    return this.prisma.collection.count({ where });
  }

  /**
   * Busca uma coleção pelo identificador.
   *
   * @param id - Identificador da coleção.
   */
  findById(id: string): Promise<Collection | null> {
    return this.prisma.collection.findFirst({ where: { id } });
  }

  /**
   * Busca uma coleção pelo slug.
   *
   * @param slug - Slug da coleção.
   */
  findBySlug(slug: string): Promise<Collection | null> {
    return this.prisma.collection.findUnique({ where: { slug } });
  }

  /**
   * Atualiza uma coleção existente.
   *
   * @param id   - Identificador da coleção.
   * @param data - Campos a atualizar.
   */
  update(id: string, data: Prisma.CollectionUpdateInput): Promise<Collection> {
    return this.prisma.collection.update({ where: { id }, data });
  }

  /**
   * Remove uma coleção.
   *
   * @param id - Identificador da coleção.
   */
  delete(id: string): Promise<Collection> {
    return this.prisma.collection.delete({ where: { id } });
  }
}
