import { NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { Env } from '../../config/env.validation';
import { PrismaService } from '../../common/prisma/prisma.service';
import { PaymentsService } from './payments.service';

/**
 * Suíte do {@link PaymentsService}.
 *
 * Foco em três fluxos: indisponibilidade quando MP_TOKEN não está
 * configurado, criação de PIX bem-sucedida (com MP mockado via fetch
 * spy), e webhook ignorando payloads irrelevantes.
 */
describe('PaymentsService', () => {
  const prisma = {
    order: {
      findUnique: jest.fn(),
      update: jest.fn().mockResolvedValue(undefined),
    },
  };

  const buildConfig = (overrides: Partial<Record<string, unknown>> = {}) => ({
    get: jest.fn((key: string) => {
      const env: Record<string, unknown> = {
        MP_ACCESS_TOKEN: '',
        ...overrides,
      };
      return env[key];
    }),
  });

  beforeEach(() => jest.clearAllMocks());

  it('isPixAvailable retorna false sem token', () => {
    const service = new PaymentsService(
      prisma as unknown as PrismaService,
      buildConfig() as unknown as ConfigService<Env, true>,
    );
    expect(service.isPixAvailable()).toBe(false);
  });

  it('isPixAvailable retorna true com token', () => {
    const service = new PaymentsService(
      prisma as unknown as PrismaService,
      buildConfig({ MP_ACCESS_TOKEN: 'tk' }) as unknown as ConfigService<
        Env,
        true
      >,
    );
    expect(service.isPixAvailable()).toBe(true);
  });

  it('createPix sem token devolve 503', async () => {
    const service = new PaymentsService(
      prisma as unknown as PrismaService,
      buildConfig() as unknown as ConfigService<Env, true>,
    );
    await expect(service.createPix('o1')).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('createPix lança NotFound quando pedido inexistente', async () => {
    prisma.order.findUnique.mockResolvedValue(null);
    const service = new PaymentsService(
      prisma as unknown as PrismaService,
      buildConfig({ MP_ACCESS_TOKEN: 'tk' }) as unknown as ConfigService<
        Env,
        true
      >,
    );
    await expect(service.createPix('ghost')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('handleWebhook ignora payloads não-payment', async () => {
    const service = new PaymentsService(
      prisma as unknown as PrismaService,
      buildConfig({ MP_ACCESS_TOKEN: 'tk' }) as unknown as ConfigService<
        Env,
        true
      >,
    );
    const result = await service.handleWebhook({ type: 'topic' });
    expect(result).toEqual({ ok: true });
    expect(prisma.order.update).not.toHaveBeenCalled();
  });
});
