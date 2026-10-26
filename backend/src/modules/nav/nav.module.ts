import { Module } from '@nestjs/common';

import { NavController } from './nav.controller';
import { NavService } from './nav.service';

/** Módulo de menu de navegação da vitrine — CRUD de itens pelo CMS. */
@Module({
  controllers: [NavController],
  providers: [NavService],
})
export class NavModule {}
