import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { Env } from './env.validation';

/**
 * Fachada tipada sobre o `ConfigService` do Nest.
 *
 * Centraliza o acesso ao ambiente validado e o expõe agrupado por domínio
 * (aplicação, JWT, MinIO), eliminando o acesso por string mágica espalhado
 * pelos serviços e garantindo autocompletar/checagem de tipos.
 */
@Injectable()
export class AppConfigService {
  constructor(private readonly config: ConfigService<Env, true>) {}

  /** Configurações gerais da aplicação HTTP. */
  get app() {
    return {
      env: this.config.get('NODE_ENV', { infer: true }),
      port: this.config.get('PORT', { infer: true }),
      corsOrigin: this.config.get('CORS_ORIGIN', { infer: true }),
    };
  }

  /** Indica se a aplicação está em ambiente de produção. */
  get isProduction(): boolean {
    return this.app.env === 'production';
  }

  /** Segredos e tempos de vida dos tokens JWT (acesso e refresh). */
  get jwt() {
    return {
      accessSecret: this.config.get('JWT_ACCESS_SECRET', { infer: true }),
      refreshSecret: this.config.get('JWT_REFRESH_SECRET', { infer: true }),
      accessTtl: this.config.get('JWT_ACCESS_TTL', { infer: true }),
      refreshTtl: this.config.get('JWT_REFRESH_TTL', { infer: true }),
    };
  }

  /** Credenciais e endpoint do storage de objetos (MinIO/S3). */
  get minio() {
    return {
      endpoint: this.config.get('MINIO_ENDPOINT', { infer: true }),
      port: this.config.get('MINIO_PORT', { infer: true }),
      useSSL: this.config.get('MINIO_USE_SSL', { infer: true }),
      accessKey: this.config.get('MINIO_ACCESS_KEY', { infer: true }),
      secretKey: this.config.get('MINIO_SECRET_KEY', { infer: true }),
      bucket: this.config.get('MINIO_BUCKET', { infer: true }),
      publicUrl: this.config.get('MINIO_PUBLIC_URL', { infer: true }),
    };
  }
}
