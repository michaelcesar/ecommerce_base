import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../../common/prisma/prisma.service';

/**
 * Forma de inclusão padrão de um produto com todas as suas relações de
 * apresentação (galeria ordenada, tamanhos com estoque, composição, categoria e
 * coleções). Centraliza o `include` para garantir consistência entre consultas.
 */
export const productInclude = {
  images: { orderBy: { position: 'asc' } },
  sizes: {
    orderBy: { position: 'asc' },
    include: {
      variants: { include: { color: true } },
    },
  },
  colors: { orderBy: { position: 'asc' } },
  composition: { orderBy: { position: 'asc' } },
  category: true,
  collections: true,
} satisfies Prisma.ProductInclude;

/** Tipo de um produto já carregado com {@link productInclude}. */
export type ProductWithRelations = Prisma.ProductGetPayload<{
  include: typeof productInclude;
}>;

/**
 * Especificação de uma variante de estoque por rótulos (tamanho × cor).
 *
 * Os rótulos são resolvidos para IDs após a criação dos tamanhos/cores.
 */
export interface ProductVariantSpec {
  sizeLabel: string;
  colorName: string;
  quantity: number;
}

/**
 * Repositório de produtos — único ponto de acesso ao Prisma para `Product` e
 * suas relações (imagens, tamanhos, cores, variantes de estoque, composição).
 */
@Injectable()
export class ProductsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Cria um produto com suas relações aninhadas e, em seguida, materializa as
   * variantes de estoque (tamanho × cor) — tudo em uma transação.
   *
   * @param data     - Entrada Prisma já montada pelo serviço.
   * @param variants - Matriz de variantes por rótulos.
   * @returns Produto criado com relações.
   */
  create(
    data: Prisma.ProductCreateInput,
    variants: ProductVariantSpec[] = [],
  ): Promise<ProductWithRelations> {
    return this.prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data,
        include: productInclude,
      });
      await this.applyVariants(tx, created, variants);
      return tx.product.findUniqueOrThrow({
        where: { id: created.id },
        include: productInclude,
      });
    });
  }

  /**
   * Lista produtos paginados conforme filtro e ordenação.
   *
   * @param params - Filtro, ordenação e janela de paginação.
   */
  findMany(params: {
    where?: Prisma.ProductWhereInput;
    orderBy?: Prisma.ProductOrderByWithRelationInput;
    skip?: number;
    take?: number;
  }): Promise<ProductWithRelations[]> {
    return this.prisma.product.findMany({
      where: params.where,
      orderBy: params.orderBy,
      skip: params.skip,
      take: params.take,
      include: productInclude,
    });
  }

  /**
   * Conta produtos que satisfazem o filtro.
   *
   * @param where - Filtro adicional.
   */
  count(where?: Prisma.ProductWhereInput): Promise<number> {
    return this.prisma.product.count({ where });
  }

  /**
   * Busca um produto pelo identificador.
   *
   * @param id - Identificador do produto.
   */
  findById(id: string): Promise<ProductWithRelations | null> {
    return this.prisma.product.findFirst({
      where: { id },
      include: productInclude,
    });
  }

  /**
   * Busca um produto pelo slug.
   *
   * @param slug - Slug do produto.
   */
  findBySlug(slug: string): Promise<ProductWithRelations | null> {
    return this.prisma.product.findUnique({
      where: { slug },
      include: productInclude,
    });
  }

  /**
   * Atualiza um produto e retorna a versão com relações.
   *
   * @param id       - Identificador do produto.
   * @param data     - Campos/relações a atualizar.
   * @param variants - Nova grade de variantes (substituição completa quando presente).
   */
  update(
    id: string,
    data: Prisma.ProductUpdateInput,
    variants?: ProductVariantSpec[],
  ): Promise<ProductWithRelations> {
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.product.update({
        where: { id },
        data,
        include: productInclude,
      });

      if (variants) {
        await tx.productVariant.deleteMany({
          where: { size: { productId: id } },
        });
        await this.applyVariants(tx, updated, variants);
      }

      return tx.product.findUniqueOrThrow({
        where: { id },
        include: productInclude,
      });
    });
  }

  /**
   * Remove um produto (relações dependentes caem por `onDelete: Cascade`).
   *
   * @param id - Identificador do produto.
   */
  delete(id: string): Promise<{ id: string }> {
    return this.prisma.product.delete({ where: { id }, select: { id: true } });
  }

  /**
   * Recupera produtos relacionados (mesma categoria, ativos).
   *
   * @param categoryId - Categoria de referência.
   * @param excludeId  - Produto a excluir do resultado.
   * @param take       - Quantidade máxima de itens.
   */
  findRelated(
    categoryId: string,
    excludeId: string,
    take: number,
  ): Promise<ProductWithRelations[]> {
    return this.prisma.product.findMany({
      where: { categoryId, status: 'ACTIVE', id: { not: excludeId } },
      orderBy: { createdAt: 'desc' },
      take,
      include: productInclude,
    });
  }

  /**
   * Insere imagens para um produto.
   *
   * @param productId - Produto dono das imagens.
   * @param images    - Lista de imagens a criar.
   */
  createImages(
    productId: string,
    images: {
      url: string;
      alt?: string;
      position: number;
      isPrimary: boolean;
    }[],
  ): Promise<Prisma.BatchPayload> {
    return this.prisma.productImage.createMany({
      data: images.map((image) => ({ ...image, productId })),
    });
  }

  /** Busca uma imagem pelo identificador. */
  findImage(imageId: string) {
    return this.prisma.productImage.findUnique({ where: { id: imageId } });
  }

  /** Remove uma imagem. */
  deleteImage(imageId: string) {
    return this.prisma.productImage.delete({ where: { id: imageId } });
  }

  /**
   * Aplica novas posições às imagens de forma atômica.
   *
   * @param updates - Pares `{ id, position }` a persistir.
   */
  reorderImages(updates: { id: string; position: number }[]): Promise<unknown> {
    return this.prisma.$transaction(
      updates.map((update) =>
        this.prisma.productImage.update({
          where: { id: update.id },
          data: { position: update.position },
        }),
      ),
    );
  }

  private async applyVariants(
    tx: Prisma.TransactionClient,
    product: ProductWithRelations,
    variants: ProductVariantSpec[],
  ): Promise<void> {
    if (!variants.length) return;

    const sizeByLabel = new Map(product.sizes.map((s) => [s.label, s.id]));
    const colorByName = new Map(product.colors.map((c) => [c.name, c.id]));

    const rows = variants
      .map((v) => {
        const sizeId = sizeByLabel.get(v.sizeLabel);
        const colorId = colorByName.get(v.colorName);
        if (!sizeId || !colorId) return null;
        return { sizeId, colorId, quantity: v.quantity };
      })
      .filter(
        (r): r is { sizeId: string; colorId: string; quantity: number } =>
          r !== null,
      );

    if (rows.length) {
      await tx.productVariant.createMany({ data: rows, skipDuplicates: true });
    }
  }
}
