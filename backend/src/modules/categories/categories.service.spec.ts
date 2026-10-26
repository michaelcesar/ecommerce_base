import { NotFoundException } from '@nestjs/common';

import { CategoriesService } from './categories.service';
import { CategoriesRepository } from './categories.repository';

/**
 * Suíte de testes do {@link CategoriesService}.
 *
 * Exercita a derivação de slug na criação e a sinalização de inexistência,
 * isolando o repositório por meio de um dublê (mock).
 */
describe('CategoriesService', () => {
  const repository = {
    create: jest.fn(),
    findById: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };
  let service: CategoriesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new CategoriesService(
      repository as unknown as CategoriesRepository,
    );
  });

  it('deriva o slug a partir do nome quando não informado', async () => {
    repository.create.mockResolvedValue({});
    await service.create({ name: 'Categoria Exemplo Premium' });
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({ slug: 'categoria-exemplo-premium' }),
    );
  });

  it('lança NotFoundException quando a categoria não existe', async () => {
    repository.findById.mockResolvedValue(null);
    await expect(service.findOne('inexistente')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
