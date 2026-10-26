import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma, NavItem } from '@prisma/client';

import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateNavItemDto } from './dto/create-nav-item.dto';
import { UpdateNavItemDto } from './dto/update-nav-item.dto';

const ITEM_INCLUDE = {
  category: { select: { id: true, name: true, slug: true } },
  collection: { select: { id: true, name: true, slug: true } },
  featuredCollection1: {
    select: { id: true, name: true, slug: true, bannerUrl: true },
  },
  featuredCollection2: {
    select: { id: true, name: true, slug: true, bannerUrl: true },
  },
} as const;

type NavItemLeaf = Prisma.NavItemGetPayload<{ include: typeof ITEM_INCLUDE }>;
type NavItemRoot = NavItemLeaf & { children: NavItemLeaf[] };

/**
 * Serviço de menu de navegação da vitrine.
 *
 * Itens de topo (parentId nulo) podem ter subitens e até duas coleções em
 * destaque exibidas como cards no mega menu.
 */
@Injectable()
export class NavService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Retorna a árvore de navegação para a vitrine — apenas itens de topo com
   * seus subitens aninhados, em ordem de posição.
   */
  async getPublicTree() {
    const roots = await this.prisma.navItem.findMany({
      where: { parentId: null },
      orderBy: { position: 'asc' },
      include: {
        ...ITEM_INCLUDE,
        children: {
          orderBy: { position: 'asc' },
          include: ITEM_INCLUDE,
        },
      },
    });
    return roots.map((item) => this.toPublic(item));
  }

  /**
   * Lista todos os itens (admin) sem estrutura em árvore.
   */
  listAll() {
    return this.prisma.navItem.findMany({
      orderBy: [{ parentId: 'asc' }, { position: 'asc' }],
      include: {
        ...ITEM_INCLUDE,
        children: { orderBy: { position: 'asc' }, include: ITEM_INCLUDE },
      },
    });
  }

  /**
   * Cria um item de navegação.
   *
   * @param dto - Dados de criação.
   */
  async create(dto: CreateNavItemDto): Promise<NavItem> {
    const position =
      dto.position ?? (await this.nextPosition(dto.parentId ?? null));
    return this.prisma.navItem.create({
      data: {
        label: dto.label,
        href: dto.href,
        position,
        parentId: dto.parentId ?? null,
        categoryId: dto.categoryId ?? null,
        collectionId: dto.collectionId ?? null,
        featuredCollection1Id: dto.featuredCollection1Id ?? null,
        featuredCollection2Id: dto.featuredCollection2Id ?? null,
      },
    });
  }

  /**
   * Atualiza um item de navegação.
   *
   * @param id  - Identificador do item.
   * @param dto - Campos a atualizar.
   */
  async update(id: string, dto: UpdateNavItemDto): Promise<NavItem> {
    await this.findOrThrow(id);
    return this.prisma.navItem.update({
      where: { id },
      data: {
        label: dto.label,
        href: dto.href ?? null,
        position: dto.position,
        parentId: dto.parentId ?? null,
        categoryId: dto.categoryId ?? null,
        collectionId: dto.collectionId ?? null,
        featuredCollection1Id: dto.featuredCollection1Id ?? null,
        featuredCollection2Id: dto.featuredCollection2Id ?? null,
      },
    });
  }

  /**
   * Remove um item de navegação.
   *
   * @param id - Identificador do item.
   */
  async remove(id: string): Promise<void> {
    await this.findOrThrow(id);
    await this.prisma.navItem.delete({ where: { id } }).catch(() => undefined);
  }

  /**
   * Reordena itens dentro do mesmo nível atribuindo `position = índice`.
   *
   * @param ids - IDs na nova ordem.
   */
  async reorder(ids: string[]): Promise<void> {
    await this.prisma.$transaction(
      ids.map((id, index) =>
        this.prisma.navItem.update({
          where: { id },
          data: { position: index },
        }),
      ),
    );
  }

  private async findOrThrow(id: string) {
    const item = await this.prisma.navItem.findFirst({ where: { id } });
    if (!item) throw new NotFoundException('Item de menu não encontrado.');
    return item;
  }

  private async nextPosition(parentId: string | null): Promise<number> {
    const last = await this.prisma.navItem.findFirst({
      where: { parentId },
      orderBy: { position: 'desc' },
    });
    return last ? last.position + 1 : 0;
  }

  private toPublic(item: NavItemRoot) {
    const resolveHref = (i: NavItemLeaf): string => {
      if (i.href) return i.href;
      if (i.category) return `/categoria/${i.category.slug}`;
      if (i.collection) return `/colecoes/${i.collection.slug}`;
      return '#';
    };

    const featuredCollections = [
      item.featuredCollection1,
      item.featuredCollection2,
    ]
      .filter((c): c is NonNullable<typeof c> => c !== null)
      .map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        bannerUrl: c.bannerUrl ?? null,
        href: `/colecoes/${c.slug}`,
      }));

    return {
      id: item.id,
      label: item.label,
      href: resolveHref(item),
      position: item.position,
      featuredCollections,
      children: item.children.map((child) => ({
        id: child.id,
        label: child.label,
        href: resolveHref(child),
        position: child.position,
        categoryId: child.categoryId,
        collectionId: child.collectionId,
      })),
    };
  }
}
