import { Module } from '@nestjs/common';

import { MediaController } from './media.controller';

/**
 * Módulo da biblioteca de mídia.
 *
 * Apenas expõe o controlador; o {@link StorageService} já é provido globalmente
 * pelo `StorageModule`.
 */
@Module({
  controllers: [MediaController],
})
export class MediaModule {}
