import { ConflictException } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';

import { OrdersService } from './orders.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CouponsService } from '../coupons/coupons.service';
import { StockMovementsService } from '../stock-movements/stock-movements.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

/**
 * Suíte de testes do {@link OrdersService}.
 *
 * Foco no controle de estoque por variante (tamanho × cor) com **reserva**:
 * a criação reserva (`reserved +=`) validando disponibilidade; a confirmação
 * converte reserva em baixa física; o cancelamento libera; e transições dentro
 * do mesmo grupo não movimentam. O PrismaService é um dublê que simula a
 * transação interativa.
 */
describe('OrdersService — estoque com reserva', () => {
  const tx = {
    order: {
      update: jest
        .fn()
        .mockResolvedValue({ id: 'o1', customer: null, items: [] }),
      create: jest.fn().mockResolvedValue({ id: 'o1' }),
      findUniqueOrThrow: jest.fn().mockResolvedValue({
        id: 'o1',
        customer: null,
        total: 0,
        items: [],
      }),
    },
    productVariant: {
      findFirst: jest.fn(),
      updateMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
    stockMovement: {
      createMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
    orderTrackingEvent: {
      create: jest.fn().mockResolvedValue({ id: 'e1' }),
    },
    coupon: {
      update: jest.fn().mockResolvedValue({ id: 'c1' }),
    },
  };

  const coupons = {
    validate: jest.fn(),
    incrementUsage: jest.fn(),
  } as unknown as CouponsService;

  const stockMovements = {
    logOrderMovements: jest.fn().mockResolvedValue({ count: 1 }),
  } as unknown as StockMovementsService;

  const mail = {
    send: jest.fn().mockResolvedValue(undefined),
    fireAndForget: jest.fn(),
  } as never;
  const config = {
    get: jest.fn().mockReturnValue('http://localhost:3000'),
  } as never;
  const webhooks = {
    dispatch: jest.fn().mockResolvedValue(undefined),
  } as never;

  const prisma = {
    order: {
      findFirst: jest.fn(),
      update: jest.fn().mockResolvedValue({ id: 'o1' }),
    },
    $transaction: jest.fn((cb: (client: typeof tx) => unknown) => cb(tx)),
  };

  let service: OrdersService;

  /** Pedido existente com um item M/Preto × 2 no status informado. */
  const existingOrder = (status: OrderStatus) => ({
    id: 'o1',
    status,
    customerId: null,
    items: [
      {
        productId: 'p1',
        productName: 'Produto Exemplo',
        sizeLabel: 'M',
        colorName: 'Preto',
        quantity: 2,
      },
    ],
  });

  /** DTO de criação com o mesmo item. */
  const createDto = (): CreateOrderDto =>
    ({
      items: [
        {
          productId: 'p1',
          productName: 'Produto Exemplo',
          sizeLabel: 'M',
          colorName: 'Preto',
          quantity: 2,
          unitPrice: 100,
        },
      ],
    }) as CreateOrderDto;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new OrdersService(
      prisma as unknown as PrismaService,
      coupons,
      stockMovements,
      mail,
      config,
      webhooks,
    );
  });

  it('reserva estoque ao criar o pedido (valida disponibilidade)', async () => {
    tx.productVariant.findFirst.mockResolvedValue({
      quantity: 12,
      reserved: 0,
    });

    await service.create(createDto());

    expect(tx.productVariant.updateMany).toHaveBeenCalledWith({
      where: {
        size: { productId: 'p1', label: 'M' },
        color: { productId: 'p1', name: 'Preto' },
      },
      data: { reserved: { increment: 2 } },
    });
    expect(tx.order.create).toHaveBeenCalled();
  });

  it('recusa a criação quando não há disponível (quantity - reserved)', async () => {
    tx.productVariant.findFirst.mockResolvedValue({ quantity: 2, reserved: 1 });

    await expect(service.create(createDto())).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(tx.order.create).not.toHaveBeenCalled();
  });

  it('converte reserva em baixa ao confirmar (PENDING_WHATSAPP → CONFIRMED)', async () => {
    prisma.order.findFirst.mockResolvedValue(
      existingOrder(OrderStatus.PENDING_WHATSAPP),
    );

    await service.update('o1', {
      status: OrderStatus.CONFIRMED,
    } as UpdateOrderDto);

    /** Sem nova checagem de disponibilidade: a reserva feita na criação é só convertida em baixa. */
    expect(tx.productVariant.findFirst).not.toHaveBeenCalled();
    expect(tx.productVariant.updateMany).toHaveBeenCalledWith({
      where: {
        size: { productId: 'p1', label: 'M' },
        color: { productId: 'p1', name: 'Preto' },
      },
      data: { quantity: { decrement: 2 }, reserved: { decrement: 2 } },
    });
  });

  it('libera a reserva ao cancelar um pedido pendente', async () => {
    prisma.order.findFirst.mockResolvedValue(
      existingOrder(OrderStatus.PENDING_WHATSAPP),
    );

    await service.update('o1', {
      status: OrderStatus.CANCELLED,
    } as UpdateOrderDto);

    expect(tx.productVariant.updateMany).toHaveBeenCalledWith({
      where: {
        size: { productId: 'p1', label: 'M' },
        color: { productId: 'p1', name: 'Preto' },
      },
      data: { reserved: { decrement: 2 } },
    });
  });

  it('devolve o físico ao cancelar um pedido confirmado', async () => {
    prisma.order.findFirst.mockResolvedValue(
      existingOrder(OrderStatus.CONFIRMED),
    );

    await service.update('o1', {
      status: OrderStatus.CANCELLED,
    } as UpdateOrderDto);

    expect(tx.productVariant.updateMany).toHaveBeenCalledWith({
      where: {
        size: { productId: 'p1', label: 'M' },
        color: { productId: 'p1', name: 'Preto' },
      },
      data: { quantity: { increment: 2 } },
    });
  });

  it('não movimenta estoque entre status do mesmo grupo (CONFIRMED → SHIPPED)', async () => {
    prisma.order.findFirst.mockResolvedValue(
      existingOrder(OrderStatus.CONFIRMED),
    );

    await service.update('o1', {
      status: OrderStatus.SHIPPED,
    } as UpdateOrderDto);

    expect(tx.productVariant.updateMany).not.toHaveBeenCalled();
  });
});
