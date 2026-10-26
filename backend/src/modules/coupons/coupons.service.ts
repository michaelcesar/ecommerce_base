import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Coupon, CouponStatus, CouponType, Prisma } from '@prisma/client';

import {
  buildPaginatedResult,
  type PaginatedResult,
} from '../../common/dto/paginated-result';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';

/**
 * Resultado de uma validação de cupom contra um subtotal.
 *
 * Quando `accepted` é verdadeiro, `discount` traz o desconto calculado e
 * `total` o subtotal após o cupom (já clamped a >= 0). Em caso negativo,
 * `reason` explica o motivo para o front exibir.
 */
export interface CouponValidationResult {
  accepted: boolean;
  reason?: string;
  coupon?: Coupon;
  discount?: number;
  total?: number;
}

/**
 * Regras de negócio dos cupons de desconto.
 *
 * O service expõe operações administrativas (CRUD) e a operação pública de
 * validação consumida pelo carrinho da vitrine. A aplicação efetiva do
 * cupom em um pedido — incremento do contador e snapshot de `discount` —
 * fica em {@link OrdersService}, evitando duplicar a lógica de "qual é o
 * subtotal final".
 */
@Injectable()
export class CouponsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Cria um cupom validando coerência entre `type` e `value`.
   *
   * @param dto - Dados validados.
   * @throws ConflictException quando o `code` já existe.
   */
  async create(dto: CreateCouponDto): Promise<Coupon> {
    this.assertValueCoherent(dto.type, dto.value);
    try {
      return await this.prisma.coupon.create({
        data: {
          code: dto.code.toUpperCase().trim(),
          description: dto.description ?? null,
          type: dto.type,
          value: new Prisma.Decimal(dto.value),
          minOrderTotal:
            dto.minOrderTotal !== undefined
              ? new Prisma.Decimal(dto.minOrderTotal)
              : null,
          maxUses: dto.maxUses ?? null,
          expiresAt: dto.expiresAt ?? null,
          status: dto.status ?? CouponStatus.ACTIVE,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Já existe um cupom com esse código.');
      }
      throw error;
    }
  }

  /**
   * Lista cupons ordenados pelos mais recentes.
   *
   * @param query - Paginação e busca.
   */
  async findAll(query: PaginationQueryDto): Promise<PaginatedResult<Coupon>> {
    const where = {
      ...(query.search && {
        OR: [
          { code: { contains: query.search, mode: 'insensitive' as const } },
          {
            description: {
              contains: query.search,
              mode: 'insensitive' as const,
            },
          },
        ],
      }),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.coupon.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.limit,
      }),
      this.prisma.coupon.count({ where }),
    ]);

    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  /**
   * Detalha um cupom.
   *
   * @param id - ID do cupom.
   * @throws NotFoundException quando não existe.
   */
  async findOne(id: string): Promise<Coupon> {
    const coupon = await this.prisma.coupon.findFirst({ where: { id } });
    if (!coupon) throw new NotFoundException('Cupom não encontrado.');
    return coupon;
  }

  /**
   * Atualiza um cupom.
   *
   * @param id  - ID do cupom.
   * @param dto - Campos a atualizar.
   */
  async update(id: string, dto: UpdateCouponDto): Promise<Coupon> {
    await this.findOne(id);
    if (dto.type !== undefined && dto.value !== undefined) {
      this.assertValueCoherent(dto.type, dto.value);
    }
    return this.prisma.coupon.update({
      where: { id },
      data: {
        ...(dto.code !== undefined && { code: dto.code.toUpperCase().trim() }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.type !== undefined && { type: dto.type }),
        ...(dto.value !== undefined && {
          value: new Prisma.Decimal(dto.value),
        }),
        ...(dto.minOrderTotal !== undefined && {
          minOrderTotal:
            dto.minOrderTotal !== null
              ? new Prisma.Decimal(dto.minOrderTotal)
              : null,
        }),
        ...(dto.maxUses !== undefined && { maxUses: dto.maxUses }),
        ...(dto.expiresAt !== undefined && { expiresAt: dto.expiresAt }),
        ...(dto.status !== undefined && { status: dto.status }),
      },
    });
  }

  /**
   * Remove um cupom.
   *
   * @param id - ID do cupom.
   */
  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.coupon.delete({ where: { id } });
  }

  /**
   * Valida um código de cupom contra um subtotal, sem aplicá-lo.
   *
   * Usado pela vitrine para mostrar o desconto antes do checkout. Retorna o
   * payload `CouponValidationResult` (nunca lança em "rejeição conhecida")
   * para o front exibir `reason` ao usuário.
   *
   * @param code     - Código informado pelo cliente (case-insensitive).
   * @param subtotal - Subtotal atual da sacola.
   */
  async validate(
    code: string,
    subtotal: number,
  ): Promise<CouponValidationResult> {
    const coupon = await this.prisma.coupon.findUnique({
      where: { code: code.toUpperCase().trim() },
    });
    if (!coupon) return { accepted: false, reason: 'Cupom inválido.' };
    if (coupon.status !== CouponStatus.ACTIVE)
      return { accepted: false, reason: 'Cupom inativo.' };
    if (coupon.expiresAt && coupon.expiresAt < new Date())
      return { accepted: false, reason: 'Cupom expirado.' };
    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses)
      return { accepted: false, reason: 'Cupom esgotado.' };
    if (coupon.minOrderTotal && subtotal < Number(coupon.minOrderTotal)) {
      return {
        accepted: false,
        reason: `Subtotal mínimo de R$ ${Number(coupon.minOrderTotal).toFixed(2)}.`,
      };
    }
    const discount = this.computeDiscount(coupon, subtotal);
    return {
      accepted: true,
      coupon,
      discount,
      total: Math.max(0, subtotal - discount),
    };
  }

  /**
   * Calcula o desconto absoluto de um cupom sobre um subtotal.
   *
   * @param coupon   - Cupom já validado.
   * @param subtotal - Subtotal da sacola.
   * @returns Desconto em reais (nunca maior que o subtotal).
   */
  computeDiscount(coupon: Coupon, subtotal: number): number {
    const value = Number(coupon.value);
    const raw =
      coupon.type === CouponType.PERCENT ? (subtotal * value) / 100 : value;
    return Math.min(subtotal, Math.max(0, Number(raw.toFixed(2))));
  }

  /**
   * Incrementa o `usedCount` do cupom de forma atômica.
   *
   * Chamado pelo `OrdersService` quando o pedido com cupom transita para
   * `CONFIRMED`. Não pertence ao service de validação porque depende do ciclo
   * de vida do pedido.
   *
   * @param tx - Cliente transacional do Prisma.
   * @param id - ID do cupom a incrementar.
   */
  incrementUsage(tx: Prisma.TransactionClient, id: string): Promise<unknown> {
    return tx.coupon.update({
      where: { id },
      data: { usedCount: { increment: 1 } },
    });
  }

  private assertValueCoherent(type: CouponType, value: number): void {
    if (type === CouponType.PERCENT && (value <= 0 || value > 100)) {
      throw new BadRequestException(
        'Cupom percentual deve estar entre 0 e 100.',
      );
    }
    if (type === CouponType.FIXED && value <= 0) {
      throw new BadRequestException('Cupom fixo deve ter valor positivo.');
    }
  }
}
