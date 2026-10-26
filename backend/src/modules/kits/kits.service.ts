import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ProductStatus } from '@prisma/client';

import {
  buildPaginatedResult,
  PaginatedResult,
} from '../../common/dto/paginated-result';
import { slugify } from '../../common/utils/slugify';
import { PrismaService } from '../../common/prisma/prisma.service';

import { CreateKitDto } from './dto/create-kit.dto';
import { UpdateKitDto } from './dto/update-kit.dto';

const KIT_INCLUDE = {
  category: true,
  images: { orderBy: { position: 'asc' as const } },
  items: {
    orderBy: { position: 'asc' as const },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          compareAtPrice: true,
          images: { where: { isPrimary: true }, take: 1 },
        },
      },
    },
  },
} satisfies Prisma.KitInclude;

export type KitWithRelations = Prisma.KitGetPayload<{
  include: typeof KIT_INCLUDE;
}>;

/**
 * Calcula o preço efetivo de venda de um kit.
 *
 * Se `priceOverride` estiver definido, usa esse valor. Caso contrário, soma os
 * preços dos produtos × quantidade de cada KitItem.
 */
export function calcKitPrice(kit: KitWithRelations): number {
  if (kit.priceOverride !== null) return Number(kit.priceOverride);
  return kit.items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0,
  );
}

/** Serviço de regras de negócio dos kits. */
@Injectable()
export class KitsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Cria um kit.
   *
   * @param dto - Dados de criação.
   * @throws BadRequestException quando slug ou SKU já existem.
   */
  async create(dto: CreateKitDto): Promise<KitWithRelations> {
    const existing = await this.prisma.kit.findFirst({
      where: {
        OR: [{ slug: slugify(dto.slug ?? dto.name) }, { sku: dto.sku }],
      },
    });
    if (existing)
      throw new BadRequestException('Slug ou SKU já utilizado por outro kit.');

    return this.prisma.kit.create({
      data: {
        name: dto.name,
        slug: dto.slug ? slugify(dto.slug) : slugify(dto.name),
        sku: dto.sku,
        description: dto.description,
        priceOverride: dto.priceOverride,
        compareAtPrice: dto.compareAtPrice,
        status: dto.status ?? ProductStatus.DRAFT,
        brand: dto.brand,
        ...(dto.categoryId && { categoryId: dto.categoryId }),
        items: dto.items?.length
          ? {
              create: dto.items.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
                position: item.position ?? 0,
              })),
            }
          : undefined,
      },
      include: KIT_INCLUDE,
    });
  }

  /**
   * Lista kits com paginação e filtros.
   *
   * @param params - Paginação, busca e filtro de status.
   */
  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: ProductStatus;
  }): Promise<PaginatedResult<KitWithRelations>> {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: Prisma.KitWhereInput = {
      ...(params.search && {
        OR: [
          { name: { contains: params.search, mode: 'insensitive' } },
          { sku: { contains: params.search, mode: 'insensitive' } },
        ],
      }),
      ...(params.status && { status: params.status }),
    };

    const [items, total] = await Promise.all([
      this.prisma.kit.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: KIT_INCLUDE,
      }),
      this.prisma.kit.count({ where }),
    ]);

    return buildPaginatedResult(items, total, page, limit);
  }

  /**
   * Recupera um kit pelo ID.
   *
   * @param id - ID do kit.
   * @throws NotFoundException quando não existe.
   */
  async findOne(id: string): Promise<KitWithRelations> {
    const kit = await this.prisma.kit.findFirst({
      where: { id },
      include: KIT_INCLUDE,
    });
    if (!kit) throw new NotFoundException('Kit não encontrado.');
    return kit;
  }

  /**
   * Recupera um kit pelo slug.
   *
   * @param slug - Slug do kit.
   * @throws NotFoundException quando não existe.
   */
  async findBySlug(slug: string): Promise<KitWithRelations> {
    const kit = await this.prisma.kit.findUnique({
      where: { slug },
      include: KIT_INCLUDE,
    });
    if (!kit) throw new NotFoundException('Kit não encontrado.');
    return kit;
  }

  /**
   * Atualiza um kit.
   *
   * @param id  - ID do kit.
   * @param dto - Campos a atualizar.
   */
  async update(id: string, dto: UpdateKitDto): Promise<KitWithRelations> {
    await this.findOne(id);

    return this.prisma.kit.update({
      where: { id },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.slug && { slug: slugify(dto.slug) }),
        ...(dto.sku && { sku: dto.sku }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.priceOverride !== undefined && {
          priceOverride: dto.priceOverride,
        }),
        ...(dto.compareAtPrice !== undefined && {
          compareAtPrice: dto.compareAtPrice,
        }),
        ...(dto.status && { status: dto.status }),
        ...(dto.brand !== undefined && { brand: dto.brand }),
        ...(dto.categoryId !== undefined && {
          category: dto.categoryId
            ? { connect: { id: dto.categoryId } }
            : { disconnect: true },
        }),
        ...(dto.items && {
          items: {
            deleteMany: {},
            create: dto.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              position: item.position ?? 0,
            })),
          },
        }),
      },
      include: KIT_INCLUDE,
    });
  }

  /**
   * Remove um kit.
   *
   * @param id - ID do kit.
   */
  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.kit.delete({ where: { id } });
  }

  /**
   * Adiciona uma imagem ao kit.
   *
   * @param id  - ID do kit.
   * @param url - URL da imagem.
   * @param alt - Texto alternativo.
   */
  async addImage(
    id: string,
    url: string,
    alt?: string,
  ): Promise<KitWithRelations> {
    await this.findOne(id);
    const count = await this.prisma.kitImage.count({ where: { kitId: id } });
    await this.prisma.kitImage.create({
      data: { kitId: id, url, alt, position: count, isPrimary: count === 0 },
    });
    return this.findOne(id);
  }

  /**
   * Remove uma imagem do kit.
   *
   * @param id      - ID do kit.
   * @param imageId - ID da imagem a remover.
   */
  async removeImage(id: string, imageId: string): Promise<KitWithRelations> {
    await this.findOne(id);
    await this.prisma.kitImage.delete({ where: { id: imageId } });
    return this.findOne(id);
  }
}
