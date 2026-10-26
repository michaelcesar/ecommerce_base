import { Module } from '@nestjs/common';

import { BannersController } from './banners.controller';
import { BannersService } from './banners.service';

/**
 * Módulo de banners promocionais da home.
 */
@Module({
  controllers: [BannersController],
  providers: [BannersService],
  exports: [BannersService],
})
export class BannersModule {}
