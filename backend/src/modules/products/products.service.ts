import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ProductStatus } from '@prisma/client';

import {
  buildPaginatedResult,
  PaginatedResult,
} from '../../common/dto/paginated-result';
import { PrismaService } from '../../common/prisma/prisma.service';
import { slugify } from '../../common/utils/slugify';
import { StorageService } from '../storage/storage.service';

import { AddImagesByUrlDto } from './dto/add-images-by-url.dto';
import { CreateProductDto } from './dto/create-product.dto';
import type { ImportProductsResult } from './products.types';
import { ProductQueryDto, ProductSort } from './dto/product-query.dto';
import { ReorderImagesDto } from './dto/reorder-images.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import {
  ProductsRepository,
  ProductWithRelations,
} from './products.repository';

/** Quantidade de produtos relacionados exibidos na ficha de um produto. */
const RELATED_PRODUCTS_LIMIT = 4;

/** Faz o parsing simples de uma linha CSV, lidando com aspas duplas. */
function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      out.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  out.push(current);
  return out.map((value) => value.trim());
}

/**
 * Regras de negócio dos produtos.
 *
 * Orquestra a montagem das relações aninhadas (tamanhos/estoque, composição,
 * coleções), a paginação filtrada da vitrine, a ficha detalhada com produtos
 * relacionados e o ciclo de vida da galeria de imagens (upload, remoção e
 * reordenação) sobre o {@link StorageService}.
 */
@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    private readonly repository: ProductsRepository,
    private readonly storage: StorageService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Importa produtos em lote a partir de CSV.
   *
   * Colunas obrigatórias: `name`, `sku`, `description`, `price`,
   * `categorySlug`. Opcionais: `compareAtPrice`, `brand`, `status`,
   * `weightGrams`, `widthCm`, `heightCm`, `lengthCm`, `tags`
   * (separadas por `|`). SKU existente é **atualizado**; novo é
   * **criado**. Linhas com erro são puladas e retornadas em `skipped`.
   *
   * @param csv - Conteúdo do arquivo CSV.
   */
  async importCsv(csv: string): Promise<ImportProductsResult> {
    const lines = csv
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      throw new BadRequestException(
        'CSV vazio. Inclua cabeçalho e ao menos uma linha de dados.',
      );
    }

    const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
    const required = ['name', 'sku', 'description', 'price', 'categoryslug'];
    for (const r of required) {
      if (!headers.includes(r)) {
        throw new BadRequestException(`Coluna obrigatória ausente: "${r}".`);
      }
    }

    const result: ImportProductsResult = {
      created: 0,
      updated: 0,
      skipped: [],
    };
    const categories = await this.prisma.category.findMany({
      select: { id: true, slug: true },
    });
    const categoryBySlug = new Map(categories.map((c) => [c.slug, c.id]));

    for (let i = 1; i < lines.length; i += 1) {
      const cols = parseCsvLine(lines[i]);
      const row = Object.fromEntries(
        headers.map((h, idx) => [h, cols[idx] ?? '']),
      ) as Record<string, string>;

      const categoryId = categoryBySlug.get(row.categoryslug);
      if (!categoryId) {
        result.skipped.push({
          line: i + 1,
          reason: `Categoria "${row.categoryslug}" não existe.`,
        });
        continue;
      }
      const price = Number(row.price);
      if (!Number.isFinite(price) || price <= 0) {
        result.skipped.push({ line: i + 1, reason: 'Preço inválido.' });
        continue;
      }

      const data: Omit<Prisma.ProductCreateInput, 'sku'> = {
        name: row.name,
        slug: slugify(row.name),
        description: row.description,
        price: new Prisma.Decimal(price),
        compareAtPrice: row.compareatprice
          ? new Prisma.Decimal(Number(row.compareatprice))
          : null,
        brand: row.brand || null,
        status:
          (row.status?.toUpperCase() as ProductStatus | undefined) ??
          ProductStatus.DRAFT,
        tags: row.tags ? row.tags.split('|').map((t) => t.trim()) : [],
        weightGrams: row.weightgrams ? Number(row.weightgrams) : null,
        widthCm: row.widthcm ? Number(row.widthcm) : null,
        heightCm: row.heightcm ? Number(row.heightcm) : null,
        lengthCm: row.lengthcm ? Number(row.lengthcm) : null,
        category: { connect: { id: categoryId } },
      };

      try {
        const existing = await this.prisma.product.findFirst({
          where: { sku: row.sku },
          select: { id: true },
        });
        if (existing) {
          await this.prisma.product.update({
            where: { id: existing.id },
            data,
          });
          result.updated += 1;
        } else {
          await this.prisma.product.create({
            data: { ...data, sku: row.sku },
          });
          result.created += 1;
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.logger.warn(`Falha ao importar linha ${i + 1}: ${message}`);
        result.skipped.push({ line: i + 1, reason: message });
      }
    }

    return result;
  }

  /**
   * Cria um produto e suas relações em uma única operação atômica.
   *
   * @param dto - Dados de criação validados.
   * @returns Produto criado com relações.
   */
  create(dto: CreateProductDto): Promise<ProductWithRelations> {
    const data: Prisma.ProductCreateInput = {
      name: dto.name,
      slug: dto.slug ? slugify(dto.slug) : slugify(dto.name),
      sku: dto.sku,
      description: dto.description,
      price: dto.price,
      compareAtPrice: dto.compareAtPrice ?? null,
      status: dto.status ?? ProductStatus.DRAFT,
      brand: dto.brand,
      tags: dto.tags ?? [],
      fabric: dto.fabric,
      careInstructions: dto.careInstructions,
      technicalInfo: dto.technicalInfo,
      weightGrams: dto.weightGrams,
      widthCm: dto.widthCm,
      heightCm: dto.heightCm,
      lengthCm: dto.lengthCm,
      category: { connect: { id: dto.categoryId } },
      collections: dto.collectionIds
        ? { connect: dto.collectionIds.map((id) => ({ id })) }
        : undefined,
      colors: dto.colors
        ? {
            create: dto.colors.map((c, index) => ({
              name: c.name,
              hexCode: c.hexCode,
              position: c.position ?? index,
            })),
          }
        : undefined,
      sizes: dto.sizes
        ? {
            create: dto.sizes.map((size, index) => ({
              label: size.label,
              position: index,
            })),
          }
        : undefined,
      composition: dto.composition
        ? {
            create: dto.composition.map((row, index) => ({
              material: row.material,
              percentage: row.percentage,
              position: index,
            })),
          }
        : undefined,
    };

    return this.repository.create(data, dto.variants ?? []);
  }

  /**
   * Lista produtos paginados aplicando filtros e ordenação.
   *
   * @param query              - Filtros, ordenação e paginação.
   * @param includeAllStatuses - Quando `false` (vitrine), restringe a ACTIVE.
   * @returns Resultado paginado de produtos.
   */
  async findAll(
    query: ProductQueryDto,
    includeAllStatuses = false,
  ): Promise<PaginatedResult<ProductWithRelations>> {
    const where = this.buildWhere(query, includeAllStatuses);
    const orderBy = this.buildOrderBy(query.sort);

    const [items, total] = await Promise.all([
      this.repository.findMany({
        where,
        orderBy,
        skip: query.skip,
        take: query.limit,
      }),
      this.repository.count(where),
    ]);

    return buildPaginatedResult(items, total, query.page, query.limit);
  }

  /**
   * Recupera a ficha pública de um produto pelo slug, com relacionados.
   *
   * @param slug - Slug do produto.
   * @returns Produto ativo e a lista de produtos relacionados.
   * @throws NotFoundException quando inexistente ou não publicado.
   */
  async findBySlug(slug: string): Promise<{
    product: ProductWithRelations;
    related: ProductWithRelations[];
  }> {
    const product = await this.repository.findBySlug(slug);
    if (!product || product.status !== ProductStatus.ACTIVE) {
      throw new NotFoundException('Produto não encontrado.');
    }

    const related = await this.repository.findRelated(
      product.categoryId,
      product.id,
      RELATED_PRODUCTS_LIMIT,
    );

    return { product, related };
  }

  /**
   * Recupera um produto pelo identificador (uso administrativo, qualquer status).
   *
   * @param id - Identificador do produto.
   * @returns Produto com relações.
   * @throws NotFoundException quando inexistente.
   */
  async findOne(id: string): Promise<ProductWithRelations> {
    const product = await this.repository.findById(id);
    if (!product) {
      throw new NotFoundException('Produto não encontrado.');
    }
    return product;
  }

  /**
   * Duplica um produto existente.
   *
   * Reaproveita todos os atributos do produto-fonte (incluindo cores, tamanhos,
   * matriz de variantes, composição e vínculos com coleções) e gera nome, slug
   * e SKU únicos para o novo registro. O status é forçado a `DRAFT` para que o
   * usuário revise antes de publicar; imagens **não** são copiadas (a galeria
   * fica vazia, evitando duplicação de objetos no storage).
   *
   * @param id - Identificador do produto-fonte.
   * @returns Produto recém-criado, com relações.
   * @throws NotFoundException quando o produto-fonte não existe.
   */
  async duplicate(id: string): Promise<ProductWithRelations> {
    const source = await this.findOne(id);

    const name = await this.uniqueName(source.name);
    const slug = await this.uniqueSlug(slugify(name));
    const sku = await this.uniqueSku(source.sku);

    const variants = source.sizes.flatMap((size) =>
      size.variants.map((variant) => ({
        sizeLabel: size.label,
        colorName: variant.color.name,
        quantity: variant.quantity,
      })),
    );

    const data: Prisma.ProductCreateInput = {
      name,
      slug,
      sku,
      description: source.description,
      price: source.price,
      compareAtPrice: source.compareAtPrice ?? null,
      status: ProductStatus.DRAFT,
      brand: source.brand,
      tags: source.tags,
      fabric: source.fabric,
      careInstructions: source.careInstructions,
      technicalInfo: source.technicalInfo,
      weightGrams: source.weightGrams,
      widthCm: source.widthCm,
      heightCm: source.heightCm,
      lengthCm: source.lengthCm,
      category: { connect: { id: source.categoryId } },
      collections: source.collections.length
        ? { connect: source.collections.map((c) => ({ id: c.id })) }
        : undefined,
      colors: source.colors.length
        ? {
            create: source.colors.map((color, index) => ({
              name: color.name,
              hexCode: color.hexCode,
              position: color.position ?? index,
            })),
          }
        : undefined,
      sizes: source.sizes.length
        ? {
            create: source.sizes.map((size, index) => ({
              label: size.label,
              position: size.position ?? index,
            })),
          }
        : undefined,
      composition: source.composition.length
        ? {
            create: source.composition.map((row, index) => ({
              material: row.material,
              percentage: row.percentage,
              position: row.position ?? index,
            })),
          }
        : undefined,
    };

    return this.repository.create(data, variants);
  }

  /**
   * Atualiza um produto. Conjuntos aninhados informados substituem integralmente
   * os existentes.
   *
   * @param id  - Identificador do produto.
   * @param dto - Campos e relações a atualizar.
   * @returns Produto atualizado com relações.
   */
  async update(
    id: string,
    dto: UpdateProductDto,
  ): Promise<ProductWithRelations> {
    await this.findOne(id);

    const data: Prisma.ProductUpdateInput = {
      name: dto.name,
      sku: dto.sku,
      description: dto.description,
      price: dto.price,
      compareAtPrice: dto.compareAtPrice ?? null,
      brand: dto.brand,
      tags: dto.tags,
      status: dto.status,
      fabric: dto.fabric,
      careInstructions: dto.careInstructions,
      technicalInfo: dto.technicalInfo,
      weightGrams: dto.weightGrams,
      widthCm: dto.widthCm,
      heightCm: dto.heightCm,
      lengthCm: dto.lengthCm,
      slug:
        dto.slug !== undefined
          ? slugify(dto.slug)
          : dto.name !== undefined
            ? slugify(dto.name)
            : undefined,
    };

    if (dto.categoryId) {
      data.category = { connect: { id: dto.categoryId } };
    }

    if (dto.collectionIds) {
      data.collections = { set: dto.collectionIds.map((id) => ({ id })) };
    }

    if (dto.colors) {
      data.colors = {
        deleteMany: {},
        create: dto.colors.map((c, index) => ({
          name: c.name,
          hexCode: c.hexCode,
          position: c.position ?? index,
        })),
      };
    }

    if (dto.sizes) {
      data.sizes = {
        deleteMany: {},
        create: dto.sizes.map((size, index) => ({
          label: size.label,
          position: index,
        })),
      };
    }

    if (dto.composition) {
      data.composition = {
        deleteMany: {},
        create: dto.composition.map((row, index) => ({
          material: row.material,
          percentage: row.percentage,
          position: index,
        })),
      };
    }

    return this.repository.update(id, data, dto.variants);
  }

  /**
   * Remove um produto. As relações dependentes caem por cascata.
   *
   * @param id - Identificador do produto.
   */
  async remove(id: string): Promise<void> {
    const product = await this.findOne(id);

    await Promise.all(
      product.images.map((image) =>
        this.storage.remove(this.storage.keyFromUrl(image.url)),
      ),
    );

    await this.repository.delete(id);
  }

  /**
   * Faz upload das imagens enviadas e as anexa à galeria do produto.
   *
   * A primeira imagem de um produto sem capa é eleita como `isPrimary`. As novas
   * posições continuam a partir da última existente.
   *
   * @param id    - Identificador do produto.
   * @param files - Arquivos recebidos via multipart.
   * @returns Produto atualizado com a galeria.
   * @throws BadRequestException quando nenhum arquivo é enviado.
   */
  async addImages(
    id: string,
    files: Express.Multer.File[],
  ): Promise<ProductWithRelations> {
    if (!files || files.length === 0) {
      throw new BadRequestException('Nenhuma imagem foi enviada.');
    }

    const product = await this.findOne(id);
    const hasPrimary = product.images.some((image) => image.isPrimary);
    const basePosition = product.images.length;

    const uploaded = await Promise.all(
      files.map((file) => this.storage.upload(file, `products/${id}`)),
    );

    await this.repository.createImages(
      id,
      uploaded.map((object, index) => ({
        url: object.url,
        position: basePosition + index,
        isPrimary: !hasPrimary && index === 0,
      })),
    );

    return this.findOne(id);
  }

  /**
   * Adiciona à galeria imagens já presentes na biblioteca de mídia, referenciadas
   * por URL — sem re-enviar o arquivo ao storage.
   *
   * @param id  - Identificador do produto.
   * @param dto - Lista de URLs públicas a vincular.
   * @returns Produto atualizado com a galeria.
   * @throws BadRequestException quando a lista de URLs for vazia.
   */
  async addImagesByUrl(
    id: string,
    dto: AddImagesByUrlDto,
  ): Promise<ProductWithRelations> {
    const product = await this.findOne(id);
    const hasPrimary = product.images.some((image) => image.isPrimary);
    const basePosition = product.images.length;

    await this.repository.createImages(
      id,
      dto.urls.map((url, index) => ({
        url,
        position: basePosition + index,
        isPrimary: !hasPrimary && index === 0,
      })),
    );

    return this.findOne(id);
  }

  /**
   * Remove uma imagem do produto (storage + banco).
   *
   * @param id      - Identificador do produto.
   * @param imageId - Identificador da imagem.
   * @returns Produto atualizado.
   * @throws NotFoundException quando a imagem não pertence ao produto.
   */
  async removeImage(
    id: string,
    imageId: string,
  ): Promise<ProductWithRelations> {
    const image = await this.repository.findImage(imageId);
    if (!image || image.productId !== id) {
      throw new NotFoundException('Imagem não encontrada para este produto.');
    }

    await this.storage.remove(this.storage.keyFromUrl(image.url));
    await this.repository.deleteImage(imageId);

    return this.findOne(id);
  }

  /**
   * Reordena a galeria de imagens do produto.
   *
   * @param id  - Identificador do produto.
   * @param dto - Lista de imagens com suas novas posições.
   * @returns Produto com a galeria reordenada.
   * @throws BadRequestException quando alguma imagem não pertence ao produto.
   */
  async reorderImages(
    id: string,
    dto: ReorderImagesDto,
  ): Promise<ProductWithRelations> {
    const product = await this.findOne(id);
    const ownedIds = new Set(product.images.map((image) => image.id));

    const allOwned = dto.images.every((image) => ownedIds.has(image.id));
    if (!allOwned) {
      throw new BadRequestException(
        'Há imagens que não pertencem a este produto.',
      );
    }

    await this.repository.reorderImages(dto.images);
    return this.findOne(id);
  }

  /**
   * Monta a cláusula `where` a partir dos filtros da consulta.
   *
   * @param query              - Filtros recebidos.
   * @param includeAllStatuses - Se falso, força status ACTIVE.
   * @returns Filtro Prisma para produtos.
   */
  private buildWhere(
    query: ProductQueryDto,
    includeAllStatuses: boolean,
  ): Prisma.ProductWhereInput {
    const where: Prisma.ProductWhereInput = {};

    if (!includeAllStatuses) {
      where.status = ProductStatus.ACTIVE;
    } else if (query.status) {
      where.status = query.status;
    }

    if (query.category) {
      where.category = { slug: query.category };
    }

    if (query.collection) {
      where.collections = { some: { slug: query.collection } };
    }

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.price = {
        ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
        ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
      };
    }

    if (query.sizes) {
      const labels = query.sizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (labels.length > 0) {
        where.sizes = { some: { label: { in: labels } } };
      }
    }

    return where;
  }

  /**
   * Traduz a opção de ordenação em uma cláusula `orderBy` do Prisma.
   *
   * @param sort - Ordenação solicitada.
   * @returns Cláusula de ordenação.
   */
  private buildOrderBy(
    sort?: ProductSort,
  ): Prisma.ProductOrderByWithRelationInput {
    switch (sort) {
      case ProductSort.PRICE_ASC:
        return { price: 'asc' };
      case ProductSort.PRICE_DESC:
        return { price: 'desc' };
      case ProductSort.NAME_ASC:
        return { name: 'asc' };
      case ProductSort.NEWEST:
      default:
        return { createdAt: 'desc' };
    }
  }

  /** Gera um nome único anexando " (cópia)", " (cópia 2)", … */
  private async uniqueName(base: string): Promise<string> {
    const baseClean = base.replace(/\s*\(cópia(?:\s\d+)?\)\s*$/i, '').trim();
    for (let attempt = 1; attempt < 100; attempt += 1) {
      const candidate =
        attempt === 1
          ? `${baseClean} (cópia)`
          : `${baseClean} (cópia ${attempt})`;
      const exists = await this.prisma.product.findFirst({
        where: { name: candidate },
        select: { id: true },
      });
      if (!exists) return candidate;
    }
    return `${baseClean} (cópia ${Date.now()})`;
  }

  /** Garante slug único acrescentando sufixo numérico em caso de colisão. */
  private async uniqueSlug(base: string): Promise<string> {
    for (let attempt = 1; attempt < 100; attempt += 1) {
      const candidate = attempt === 1 ? base : `${base}-${attempt}`;
      const exists = await this.prisma.product.findUnique({
        where: { slug: candidate },
        select: { id: true },
      });
      if (!exists) return candidate;
    }
    return `${base}-${Date.now()}`;
  }

  /** Garante SKU único acrescentando sufixo numérico em caso de colisão. */
  private async uniqueSku(base: string): Promise<string> {
    for (let attempt = 1; attempt < 100; attempt += 1) {
      const candidate =
        attempt === 1 ? `${base}-COPIA` : `${base}-COPIA-${attempt}`;
      const exists = await this.prisma.product.findFirst({
        where: { sku: candidate },
        select: { id: true },
      });
      if (!exists) return candidate;
    }
    return `${base}-COPIA-${Date.now()}`;
  }
}
