import { Global, Module } from '@nestjs/common';

import { StorageService } from './storage.service';

/**
 * Módulo global de storage de objetos (MinIO/S3).
 *
 * Disponibiliza o {@link StorageService} a todos os módulos que precisam
 * persistir mídia (ex.: imagens de produto e banners de coleção).
 */
@Global()
@Module({
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}
