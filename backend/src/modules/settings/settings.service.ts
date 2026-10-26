import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Setting } from '@prisma/client';

import { PrismaService } from '../../common/prisma/prisma.service';

/**
 * Regras de negócio das configurações institucionais (chave/valor JSON).
 *
 * Expõe operações de leitura, gravação idempotente (upsert por chave) e
 * remoção.
 */
@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Lista todas as configurações. */
  findAll(): Promise<Setting[]> {
    return this.prisma.setting.findMany({ orderBy: { key: 'asc' } });
  }

  /**
   * Recupera uma configuração pela chave.
   *
   * @param key - Chave única da configuração.
   * @throws NotFoundException quando inexistente.
   */
  async findByKey(key: string): Promise<Setting> {
    const setting = await this.prisma.setting.findUnique({ where: { key } });
    if (!setting) {
      throw new NotFoundException('Configuração não encontrada.');
    }
    return setting;
  }

  /**
   * Cria ou atualiza uma configuração pela chave (idempotente).
   *
   * @param key   - Chave da configuração.
   * @param value - Valor JSON a persistir.
   */
  upsert(key: string, value: unknown): Promise<Setting> {
    const jsonValue = value as Prisma.InputJsonValue;
    return this.prisma.setting.upsert({
      where: { key },
      update: { value: jsonValue },
      create: { key, value: jsonValue },
    });
  }

  /**
   * Remove uma configuração pela chave.
   *
   * @param key - Chave da configuração.
   */
  async remove(key: string): Promise<void> {
    await this.findByKey(key);
    await this.prisma.setting.delete({ where: { key } });
  }
}
