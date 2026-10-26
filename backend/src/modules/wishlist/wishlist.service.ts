import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../../common/prisma/prisma.service';
import { productInclude } from '../products/products.repository';

/**
 * Regras da lista de favoritos (wishlist) do cliente.
 *
 * Modelo simples M:N (`customer ↔ product`); operações são idempotentes
 * (add/remove silenciosos quando o estado já é o desejado).
 */
@Injectable()
export class WishlistService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lista os produtos favoritados pelo cliente.
   *
   * @param customerId - ID do cliente autenticado.
   */
  async findMine(customerId: string) {
    const items = await this.prisma.wishlistItem.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
      include: { product: { include: productInclude } },
    });
    return items.map((i) => i.product);
  }

  /**
   * Adiciona um produto à wishlist. Idempotente — repetir não duplica.
   *
   * @param customerId - ID do cliente.
   * @param productId  - ID do produto.
   */
  async add(customerId: string, productId: string): Promise<void> {
    try {
      await this.prisma.wishlistItem.create({
        data: { customerId, productId },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        return;
      }
      throw error;
    }
  }

  /**
   * Remove um produto da wishlist (silencioso quando não existe).
   *
   * @param customerId - ID do cliente.
   * @param productId  - ID do produto.
   */
  async remove(customerId: string, productId: string): Promise<void> {
    await this.prisma.wishlistItem
      .delete({
        where: { customerId_productId: { customerId, productId } },
      })
      .catch(() => undefined);
  }
}
