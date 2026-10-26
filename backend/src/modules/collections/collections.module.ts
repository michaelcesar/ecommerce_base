import { Module } from '@nestjs/common';

import { CollectionsController } from './collections.controller';
import { CollectionsRepository } from './collections.repository';
import { CollectionsService } from './collections.service';

/**
 * Módulo de coleções. Exporta o serviço para reúso (ex.: vínculo de produtos).
 */
@Module({
  controllers: [CollectionsController],
  providers: [CollectionsService, CollectionsRepository],
  exports: [CollectionsService],
})
export class CollectionsModule {}
