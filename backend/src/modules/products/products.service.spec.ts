import { ProductStatus } from '@prisma/client';

import { ProductsService } from './products.service';
import { ProductsRepository } from './products.repository';
import { StorageService } from '../storage/storage.service';
import { ProductQueryDto } from './dto/product-query.dto';

/**
 * Suíte de testes do {@link ProductsService}.
 *
 * Verifica duas regras críticas: a vitrine pública só expõe produtos ativos e a
 * criação monta corretamente o grafo de relações aninhadas (slug, categoria,
 * tamanhos com estoque). Repositório e storage são substituídos por dublês.
 */
describe('ProductsService', () => {
  const repository = {
    findMany: jest.fn().mockResolvedValue([]),
    count: jest.fn().mockResolvedValue(0),
    create: jest.fn().mockResolvedValue({}),
  };
  const storage = {};
  let service: ProductsService;

  beforeEach(() => {
    jest.clearAllMocks();
    const prisma = {} as never;
    service = new ProductsService(
      repository as unknown as ProductsRepository,
      storage as unknown as StorageService,
      prisma,
    );
  });

  it('restringe a listagem pública a produtos ACTIVE', async () => {
    const query = Object.assign(new ProductQueryDto(), { page: 1, limit: 12 });
    await service.findAll(query, false);

    expect(repository.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ status: ProductStatus.ACTIVE }),
      }),
    );
  });

  it('monta o grafo de criação (slug, categoria, tamanhos, cores) e repassa as variantes', async () => {
    await service.create({
      name: 'Produto X',
      sku: 'SKU-X-1',
      description: 'Descrição de teste suficiente.',
      price: 10,
      categoryId: 'cat-1',
      sizes: [{ label: 'M' }],
      colors: [{ name: 'Preto' }],
      variants: [{ sizeLabel: 'M', colorName: 'Preto', quantity: 3 }],
    });

    const [data, variants] = repository.create.mock.calls[0];
    expect(data.slug).toBe('produto-x');
    expect(data.category).toEqual({ connect: { id: 'cat-1' } });
    expect(data.sizes.create[0]).toMatchObject({ label: 'M', position: 0 });
    expect(data.colors.create[0]).toMatchObject({ name: 'Preto', position: 0 });
    expect(variants).toEqual([
      { sizeLabel: 'M', colorName: 'Preto', quantity: 3 },
    ]);
  });
});
