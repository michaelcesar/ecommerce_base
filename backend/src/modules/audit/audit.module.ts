import { Global, Module } from '@nestjs/common';

import { AuditController } from './audit.controller';
import { AuditInterceptor } from './audit.interceptor';
import { AuditService } from './audit.service';

/**
 * Auditoria de ações administrativas.
 *
 * `@Global` para que o `AuditInterceptor` injete `AuditService` sem
 * precisar importar em cada módulo. O interceptor é registrado em
 * `app.module.ts` via `APP_INTERCEPTOR`.
 */
@Global()
@Module({
  controllers: [AuditController],
  providers: [AuditService, AuditInterceptor],
  exports: [AuditService, AuditInterceptor],
})
export class AuditModule {}
