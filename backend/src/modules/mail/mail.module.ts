import { Global, Module } from '@nestjs/common';

import { MailService } from './mail.service';

/**
 * Módulo de e-mail transacional.
 *
 * Marcado como `@Global` para que qualquer service (Orders, Auth,
 * PasswordReset) injete `MailService` sem precisar importar este módulo.
 */
@Global()
@Module({
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
