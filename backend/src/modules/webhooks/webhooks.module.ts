import { Global, Module } from '@nestjs/common';

import { WebhooksController } from './webhooks.controller';
import { WebhooksService } from './webhooks.service';

/**
 * Webhooks de saída — `@Global` para que outros services (Orders, Reviews)
 * possam injetar `WebhooksService.dispatch` sem precisar importar.
 */
@Global()
@Module({
  controllers: [WebhooksController],
  providers: [WebhooksService],
  exports: [WebhooksService],
})
export class WebhooksModule {}
