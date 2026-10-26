import { BadRequestException, ConflictException } from '@nestjs/common';
import { CouponStatus, CouponType, Prisma } from '@prisma/client';

import { PrismaService } from '../../common/prisma/prisma.service';
import { CouponsService } from './coupons.service';

/**
 * Suíte do {@link CouponsService}.
 *
 * Cobre validações (tipo×valor, código duplicado, datas, limites) e o
 * cálculo de desconto para os dois tipos (PERCENT e FIXED).
 */
describe('CouponsService', () => {
  const prisma = {
    coupon: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };
  let service: CouponsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new CouponsService(prisma as unknown as PrismaService);
  });

  it('recusa cupom PERCENT com valor > 100', async () => {
    await expect(
      service.create({
        code: 'X',
        type: CouponType.PERCENT,
        value: 150,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('mapeia P2002 (código duplicado) para ConflictException', async () => {
    prisma.coupon.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('dup', {
        code: 'P2002',
        clientVersion: '5.0',
      }),
    );
    await expect(
      service.create({
        code: 'BEMVINDO',
        type: CouponType.FIXED,
        value: 10,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('aceita cupom PERCENT calculando desconto proporcional', () => {
    const discount = service.computeDiscount(
      {
        id: 'c1',
        code: 'A',
        description: null,
        type: CouponType.PERCENT,
        value: new Prisma.Decimal(10),
        minOrderTotal: null,
        maxUses: null,
        usedCount: 0,
        expiresAt: null,
        status: CouponStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      200,
    );
    expect(discount).toBe(20);
  });

  it('aceita cupom FIXED clamped ao subtotal', () => {
    const discount = service.computeDiscount(
      {
        id: 'c2',
        code: 'A',
        description: null,
        type: CouponType.FIXED,
        value: new Prisma.Decimal(50),
        minOrderTotal: null,
        maxUses: null,
        usedCount: 0,
        expiresAt: null,
        status: CouponStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      30,
    );
    expect(discount).toBe(30);
  });

  it('validate: rejeita cupom inativo', async () => {
    prisma.coupon.findUnique.mockResolvedValue({
      id: 'c',
      code: 'X',
      type: CouponType.PERCENT,
      value: new Prisma.Decimal(10),
      minOrderTotal: null,
      maxUses: null,
      usedCount: 0,
      expiresAt: null,
      status: CouponStatus.ARCHIVED,
    });
    const result = await service.validate('X', 100);
    expect(result.accepted).toBe(false);
    expect(result.reason).toMatch(/inativo/i);
  });

  it('validate: rejeita quando subtotal < minOrderTotal', async () => {
    prisma.coupon.findUnique.mockResolvedValue({
      id: 'c',
      code: 'X',
      type: CouponType.PERCENT,
      value: new Prisma.Decimal(10),
      minOrderTotal: new Prisma.Decimal(200),
      maxUses: null,
      usedCount: 0,
      expiresAt: null,
      status: CouponStatus.ACTIVE,
    });
    const result = await service.validate('X', 100);
    expect(result.accepted).toBe(false);
    expect(result.reason).toMatch(/mínimo/i);
  });

  it('validate: aceita e devolve desconto/total', async () => {
    prisma.coupon.findUnique.mockResolvedValue({
      id: 'c',
      code: 'X',
      type: CouponType.PERCENT,
      value: new Prisma.Decimal(10),
      minOrderTotal: null,
      maxUses: null,
      usedCount: 0,
      expiresAt: null,
      status: CouponStatus.ACTIVE,
    });
    const result = await service.validate('X', 200);
    expect(result.accepted).toBe(true);
    expect(result.discount).toBe(20);
    expect(result.total).toBe(180);
  });
});
