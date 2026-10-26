import { Global, Module } from '@nestjs/common';

import { PrismaService } from './prisma.service';

/**
 * Módulo global que provê o {@link PrismaService}.
 *
 * Por ser `@Global`, o acesso ao banco fica disponível a todos os módulos sem
 * reimportações repetitivas, mantendo um único pool de conexões.
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
