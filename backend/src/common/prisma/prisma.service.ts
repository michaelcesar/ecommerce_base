import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * Cliente único do Prisma para toda a aplicação.
 *
 * Estende o `PrismaClient` e ancora seu ciclo de vida ao do módulo Nest: abre a
 * conexão em `onModuleInit` e a encerra de forma limpa em `onModuleDestroy`,
 * evitando vazamento de conexões durante o shutdown.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  /** Estabelece a conexão com o banco ao inicializar o módulo. */
  async onModuleInit(): Promise<void> {
    await this.$connect();
    this.logger.log('Conexão com o banco de dados estabelecida.');
  }

  /** Encerra a conexão de forma graciosa ao destruir o módulo. */
  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
