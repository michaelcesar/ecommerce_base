import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, StockMovement, StockMovementKind } from '@prisma/client';

import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/dto/paginated-result';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AdjustStockDto } from './dto/adjust-stock.dto';

/** Estoque de uma variante individual. */
export interface VariantStock {
  sizeLabel: string;
  colorName: string | null;
  hexCode: string | null;
  quantity: number;
  reserved: number;
  available: number;
}

/** Resumo de estoque de um produto com todas as suas variantes. */
export interface ProductStockOverview {
  productId: string;
  name: string;
  slug: string;
  status: string;
  imageUrl: string | null;
  totalQuantity: number;
  totalReserved: number;
  totalAvailable: number;
  variants: VariantStock[];
}

interface AuditOrderRow {
  productId: string;
  sizeLabel: string;
  colorName?: string | null;
  delta: number;
  kind: StockMovementKind;
}

/**
 * Movimentações de estoque — auditoria e ajustes manuais.
 *
 * Toda entrada de auditoria de pedidos é gravada via `logOrderMovements`
 * a partir do `OrdersService`. Os ajustes manuais entram pela API admin via
 * `adjust`, que altera o estoque e registra a movimentação na mesma transação.
 */
@Injectable()
export class StockMovementsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Aplica um ajuste manual ao estoque de uma variante e o registra.
   *
   * @param dto      - Dados do ajuste validados.
   * @param authorId - Id do admin que solicitou o ajuste.
   * @throws NotFoundException Quando a variante não existe.
   * @throws ConflictException Quando a saída excede a disponibilidade.
   */
  async adjust(dto: AdjustStockDto, authorId: string): Promise<StockMovement> {
    return this.prisma.$transaction(async (tx) => {
      const variant = await tx.productVariant.findFirst({
        where: {
          size: { productId: dto.productId, label: dto.sizeLabel },
          ...(dto.colorName && {
            color: { productId: dto.productId, name: dto.colorName },
          }),
        },
      });
      if (!variant) throw new NotFoundException('Variante não encontrada.');

      const available = variant.quantity - variant.reserved;
      if (dto.delta < 0 && available + dto.delta < 0) {
        throw new ConflictException(
          `Saída de ${-dto.delta} excede a disponibilidade (${available}).`,
        );
      }

      await tx.productVariant.update({
        where: { id: variant.id },
        data: { quantity: { increment: dto.delta } },
      });

      return tx.stockMovement.create({
        data: {
          productId: dto.productId,
          sizeLabel: dto.sizeLabel,
          colorName: dto.colorName ?? null,
          kind:
            dto.delta > 0
              ? StockMovementKind.ADJUSTMENT_IN
              : StockMovementKind.ADJUSTMENT_OUT,
          delta: dto.delta,
          reason: dto.reason,
          authorId,
        },
      });
    });
  }

  /**
   * Registra movimentações de estoque originadas por transição de pedido.
   * Deve ser chamado dentro de uma transação ativa do `OrdersService`.
   *
   * @param tx      - Instância da transação Prisma ativa.
   * @param orderId - ID do pedido.
   * @param rows    - Linhas de movimentação a registrar.
   */
  async logOrderMovements(
    tx: Prisma.TransactionClient,
    orderId: string,
    rows: AuditOrderRow[],
  ): Promise<void> {
    await tx.stockMovement.createMany({
      data: rows.map((r) => ({
        productId: r.productId,
        sizeLabel: r.sizeLabel,
        colorName: r.colorName ?? null,
        kind: r.kind,
        delta: r.delta,
        orderId,
      })),
    });
  }

  /**
   * Retorna visão de estoque agregada por produto.
   *
   * Cada item traz totais (quantity, reserved, available) e a lista de todas
   * as variantes do produto. Usado pela tela de estoque do CMS.
   *
   * @param query     - Paginação.
   * @param search    - Filtro parcial por nome de produto.
   * @param productId - Restringe a um único produto (para tela de detalhe).
   */
  async overview(
    query: PaginationQueryDto,
    search?: string,
    productId?: string,
  ): Promise<PaginatedResult<ProductStockOverview>> {
    const where: Prisma.ProductWhereInput = {
      ...(productId && { id: productId }),
      ...(search && {
        name: { contains: search, mode: Prisma.QueryMode.insensitive },
      }),
    };

    const [total, products] = await this.prisma.$transaction([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: query.skip,
        take: query.limit,
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
          images: {
            take: 1,
            orderBy: { position: 'asc' },
            select: { url: true },
          },
          sizes: {
            orderBy: { position: 'asc' },
            select: {
              label: true,
              variants: {
                select: {
                  quantity: true,
                  reserved: true,
                  color: { select: { name: true, hexCode: true } },
                },
              },
            },
          },
        },
      }),
    ]);

    const items: ProductStockOverview[] = products.map((p) => {
      const variants: VariantStock[] = p.sizes.flatMap((s) =>
        s.variants.map((v) => ({
          sizeLabel: s.label,
          colorName: v.color.name,
          hexCode: v.color.hexCode,
          quantity: v.quantity,
          reserved: v.reserved,
          available: v.quantity - v.reserved,
        })),
      );
      const totalQuantity = variants.reduce((sum, v) => sum + v.quantity, 0);
      const totalReserved = variants.reduce((sum, v) => sum + v.reserved, 0);
      return {
        productId: p.id,
        name: p.name,
        slug: p.slug,
        status: p.status as string,
        imageUrl: p.images[0]?.url ?? null,
        totalQuantity,
        totalReserved,
        totalAvailable: totalQuantity - totalReserved,
        variants,
      };
    });

    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  /**
   * Lista movimentações com paginação.
   *
   * @param query     - Paginação.
   * @param productId - Filtro opcional por produto.
   */
  async findAll(
    query: PaginationQueryDto,
    productId?: string,
  ): Promise<PaginatedResult<StockMovement>> {
    const where: Prisma.StockMovementWhereInput = {
      ...(productId && { productId }),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.stockMovement.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.limit,
        include: {
          product: { select: { id: true, name: true } },
          author: { select: { id: true, name: true } },
        },
      }),
      this.prisma.stockMovement.count({ where }),
    ]);

    return buildPaginatedResult(items, total, query.page, query.limit);
  }
}
