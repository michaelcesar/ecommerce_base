import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { Roles } from '../../common/decorators/roles.decorator';
import { buildPaginatedResult } from '../../common/dto/paginated-result';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { StorageService } from '../storage/storage.service';

/**
 * Endpoints da biblioteca de mídia (CMS).
 *
 * Centralizam o envio, a listagem e a remoção de arquivos no storage,
 * desacoplando os formulários (banners, coleções) do mecanismo de upload: o
 * cliente envia uma imagem, recebe sua URL pública e a referencia onde precisar.
 * Todas as operações exigem papel ADMIN ou EDITOR.
 */
@ApiTags('media')
@ApiBearerAuth()
@Controller('media')
export class MediaController {
  constructor(private readonly storage: StorageService) {}

  /**
   * Lista os objetos da biblioteca de mídia com paginação e busca opcional.
   *
   * A ordenação é sempre do mais recente ao mais antigo (definida no
   * {@link StorageService}). A filtragem e o fatiamento ocorrem em memória
   * após a listagem do bucket, pois o MinIO não oferece busca nativa.
   *
   * @param query - Parâmetros de paginação e busca (`page`, `limit`, `search`).
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get()
  @ApiOperation({ summary: 'Lista os arquivos da biblioteca de mídia.' })
  async list(@Query() query: PaginationQueryDto) {
    const all = await this.storage.list();

    const filtered = query.search
      ? all.filter((o) =>
          (o.key.split('/').pop() ?? o.key)
            .toLowerCase()
            .includes(query.search!.toLowerCase()),
        )
      : all;

    return buildPaginatedResult(
      filtered.slice(query.skip, query.skip + query.limit),
      filtered.length,
      query.page,
      query.limit,
    );
  }

  /**
   * Envia um arquivo para a biblioteca e retorna sua URL pública.
   *
   * @param file - Arquivo recebido via multipart (campo `file`).
   * @throws BadRequestException quando nenhum arquivo é enviado.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiConsumes('multipart/form-data')
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Envia um arquivo para a biblioteca.' })
  upload(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Nenhum arquivo foi enviado.');
    }
    return this.storage.upload(file, 'media');
  }

  /**
   * Remove um objeto da biblioteca pela sua chave.
   *
   * @param key - Chave do objeto a remover.
   * @throws BadRequestException quando a chave não é informada.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um arquivo da biblioteca.' })
  async remove(@Query('key') key: string): Promise<void> {
    if (!key) {
      throw new BadRequestException('A chave do arquivo é obrigatória.');
    }
    await this.storage.remove(key);
  }
}
