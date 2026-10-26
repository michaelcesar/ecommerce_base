import {
  Injectable,
  InternalServerErrorException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { Client as MinioClient } from 'minio';
import { randomUUID } from 'crypto';
import { extname } from 'path';

import { AppConfigService } from '../../config/app-config.service';

/**
 * Resultado da persistência de um objeto no storage.
 */
export interface StoredObject {
  /** Caminho/chave do objeto dentro do bucket. */
  key: string;
  /** URL pública para consumo direto pelo frontend. */
  url: string;
}

/**
 * Item retornado pela listagem da biblioteca de mídia.
 */
export interface StorageObject {
  key: string;
  url: string;
  size: number;
  lastModified: string;
}

/**
 * Serviço de storage de objetos sobre MinIO (compatível com S3).
 *
 * Encapsula o cliente MinIO, garante a existência do bucket no boot e expõe
 * operações de alto nível (upload e remoção) com geração de chaves únicas e
 * resolução de URL pública. O domínio nunca lida com o cliente diretamente.
 */
@Injectable()
export class StorageService implements OnModuleInit {
  private readonly logger = new Logger(StorageService.name);
  private readonly client: MinioClient;
  private readonly bucket: string;
  private readonly publicUrl: string;

  constructor(private readonly config: AppConfigService) {
    const { endpoint, port, useSSL, accessKey, secretKey, bucket, publicUrl } =
      this.config.minio;

    this.client = new MinioClient({
      endPoint: endpoint,
      port,
      useSSL,
      accessKey,
      secretKey,
    });
    this.bucket = bucket;
    this.publicUrl = publicUrl.replace(/\/+$/, '');
  }

  /**
   * Garante que o bucket exista e seja publicamente legível ao iniciar o módulo.
   *
   * As imagens da vitrine (banners, produtos, mídia) são públicas por
   * natureza; sem a policy de leitura anônima, as URLs retornadas resultam em
   * 403 e quebram tanto o preview do CMS quanto a vitrine.
   */
  async onModuleInit(): Promise<void> {
    const exists = await this.client
      .bucketExists(this.bucket)
      .catch(() => false);
    if (!exists) {
      await this.client.makeBucket(this.bucket);
      this.logger.log(`Bucket "${this.bucket}" criado.`);
    }
    await this.ensurePublicReadPolicy();
  }

  /**
   * Aplica (de forma idempotente) a policy de leitura pública dos objetos.
   *
   * Falhas são apenas registradas para não impedir o boot da aplicação em
   * ambientes onde a definição de policy seja restrita.
   */
  private async ensurePublicReadPolicy(): Promise<void> {
    const policy = JSON.stringify({
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Principal: { AWS: ['*'] },
          Action: ['s3:GetObject'],
          Resource: [`arn:aws:s3:::${this.bucket}/*`],
        },
      ],
    });

    try {
      await this.client.setBucketPolicy(this.bucket, policy);
    } catch (error) {
      this.logger.warn(
        `Não foi possível aplicar a policy pública ao bucket "${this.bucket}": ${error}`,
      );
    }
  }

  /**
   * Envia um arquivo para o storage sob um prefixo lógico (ex.: "products").
   *
   * A chave final combina o prefixo, um UUID e a extensão original, evitando
   * colisões e preservando o tipo do arquivo.
   *
   * @param file - Arquivo recebido via multipart (Multer).
   * @param prefix - Pasta lógica de destino dentro do bucket.
   * @returns Chave e URL pública do objeto armazenado.
   * @throws InternalServerErrorException quando o upload falha.
   */
  async upload(
    file: Express.Multer.File,
    prefix = 'uploads',
  ): Promise<StoredObject> {
    const key = `${prefix}/${randomUUID()}${extname(file.originalname)}`;

    try {
      await this.client.putObject(this.bucket, key, file.buffer, file.size, {
        'Content-Type': file.mimetype,
      });
    } catch (error) {
      this.logger.error('Falha ao enviar objeto ao storage.', error as Error);
      throw new InternalServerErrorException('Falha no upload do arquivo.');
    }

    return { key, url: this.resolveUrl(key) };
  }

  /**
   * Lista objetos do bucket sob um prefixo, ordenados do mais recente ao mais
   * antigo. Alimenta a biblioteca de mídia do CMS.
   *
   * @param prefix - Prefixo lógico a listar. String vazia lista todo o bucket.
   * @returns Objetos com chave, URL pública, tamanho e data de modificação.
   */
  async list(prefix = ''): Promise<StorageObject[]> {
    const objects = await new Promise<StorageObject[]>((resolve, reject) => {
      const found: StorageObject[] = [];
      const stream = this.client.listObjectsV2(
        this.bucket,
        prefix ? `${prefix}/` : '',
        true,
      );

      stream.on('data', (item) => {
        if (!item.name) return;
        found.push({
          key: item.name,
          url: this.resolveUrl(item.name),
          size: item.size ?? 0,
          lastModified: (item.lastModified ?? new Date()).toISOString(),
        });
      });
      stream.on('error', reject);
      stream.on('end', () => resolve(found));
    });

    return objects.sort((a, b) => b.lastModified.localeCompare(a.lastModified));
  }

  /**
   * Remove um objeto do storage de forma idempotente.
   *
   * @param key - Chave do objeto a remover.
   */
  async remove(key: string): Promise<void> {
    await this.client.removeObject(this.bucket, key).catch((error) => {
      this.logger.warn(`Não foi possível remover "${key}": ${error}`);
    });
  }

  /**
   * Resolve a URL pública de uma chave de objeto.
   *
   * @param key - Chave do objeto.
   * @returns URL absoluta acessível pelo cliente.
   */
  resolveUrl(key: string): string {
    return `${this.publicUrl}/${key}`;
  }

  /**
   * Extrai a chave do objeto a partir de uma URL pública previamente resolvida.
   *
   * Operação inversa de {@link resolveUrl}, usada para localizar o objeto a
   * remover quando apenas a URL persistida está disponível.
   *
   * @param url - URL pública do objeto.
   * @returns Chave correspondente dentro do bucket.
   */
  keyFromUrl(url: string): string {
    return url.startsWith(this.publicUrl)
      ? url.slice(this.publicUrl.length + 1)
      : url;
  }
}
