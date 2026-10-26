import { Module } from '@nestjs/common';

import { FabricsController } from './fabrics.controller';
import { FabricsService } from './fabrics.service';

/**
 * Módulo de tipos de tecido (lookup editável do catálogo).
 */
@Module({
  controllers: [FabricsController],
  providers: [FabricsService],
  exports: [FabricsService],
})
export class FabricsModule {}
