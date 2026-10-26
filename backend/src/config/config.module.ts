import { Global, Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';

import { AppConfigService } from './app-config.service';
import { validateEnv } from './env.validation';

/**
 * Módulo global de configuração.
 *
 * Carrega o `.env`, valida-o com Zod no boot e disponibiliza o
 * {@link AppConfigService} tipado para toda a aplicação. Por ser `@Global`,
 * não precisa ser reimportado nos demais módulos.
 */
@Global()
@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnv,
    }),
  ],
  providers: [AppConfigService],
  exports: [AppConfigService],
})
export class ConfigModule {}
