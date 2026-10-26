import { Injectable, NotFoundException } from '@nestjs/common';
import { Address } from '@prisma/client';

import { PrismaService } from '../../common/prisma/prisma.service';
import { UpsertAddressDto } from './dto/upsert-address.dto';

/**
 * Address book do cliente.
 *
 * Cliente pode ter múltiplos endereços; só um pode estar marcado como
 * padrão (o service zera os demais ao marcar um novo como `isDefault`).
 */
@Injectable()
export class AddressesService {
  constructor(private readonly prisma: PrismaService) {}

  /** Lista endereços do cliente (padrão em primeiro). */
  listMine(customerId: string): Promise<Address[]> {
    return this.prisma.address.findMany({
      where: { customerId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  /** Cria endereço. Se `isDefault`, desmarca os outros do mesmo cliente. */
  async create(customerId: string, dto: UpsertAddressDto): Promise<Address> {
    return this.prisma.$transaction(async (tx) => {
      if (dto.isDefault) {
        await tx.address.updateMany({
          where: { customerId },
          data: { isDefault: false },
        });
      }
      return tx.address.create({
        data: { ...dto, customerId },
      });
    });
  }

  /** Atualiza um endereço (valida posse). */
  async update(
    customerId: string,
    id: string,
    dto: UpsertAddressDto,
  ): Promise<Address> {
    const existing = await this.prisma.address.findFirst({
      where: { id, customerId },
    });
    if (!existing) throw new NotFoundException('Endereço não encontrado.');

    return this.prisma.$transaction(async (tx) => {
      if (dto.isDefault) {
        await tx.address.updateMany({
          where: { customerId, id: { not: id } },
          data: { isDefault: false },
        });
      }
      return tx.address.update({ where: { id }, data: dto });
    });
  }

  /** Remove um endereço (valida posse). */
  async remove(customerId: string, id: string): Promise<void> {
    const existing = await this.prisma.address.findFirst({
      where: { id, customerId },
    });
    if (!existing) throw new NotFoundException('Endereço não encontrado.');
    await this.prisma.address.delete({ where: { id } });
  }
}
