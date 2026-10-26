import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';

import { AddImagesByUrlDto } from './dto/add-images-by-url.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { ImportProductsDto } from './dto/import-products.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { ReorderImagesDto } from './dto/reorder-images.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

/** Número máximo de imagens aceitas por requisição de upload multipart. */
const MAX_IMAGES_PER_UPLOAD = 30;

/**
 * Endpoints de produtos.
 *
 * A vitrine (listagem e ficha por slug) é pública e restrita a produtos ativos.
 * A gestão (criação, edição, remoção e galeria) exige papel ADMIN/EDITOR. As
 * rotas estáticas (`manage`) são declaradas antes da rota dinâmica `:slug` para
 * evitar captura indevida do parâmetro.
 */
@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /**
   * Lista produtos ativos da vitrine (público).
   *
   * @param query - Filtros, ordenação e paginação.
   */
  @Public()
  @Get()
  @ApiOperation({ summary: 'Lista produtos ativos (vitrine).' })
  findAll(@Query() query: ProductQueryDto) {
    return this.productsService.findAll(query, false);
  }

  /**
   * Lista produtos de todos os status (gestão).
   *
   * @param query - Filtros, ordenação e paginação.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Get('manage')
  @ApiOperation({ summary: 'Lista produtos de qualquer status (CMS).' })
  findAllManaged(@Query() query: ProductQueryDto) {
    return this.productsService.findAll(query, true);
  }

  /**
   * Detalha um produto por id, em qualquer status (gestão).
   *
   * @param id - Identificador do produto.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Get('manage/:id')
  @ApiOperation({ summary: 'Detalha um produto para edição (CMS).' })
  findOneManaged(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  /**
   * Importa produtos em lote a partir de um CSV.
   *
   * SKU existente atualiza; novo cria. Não cria tamanhos/cores/variantes —
   * use a tela de edição para refinar.
   *
   * @param dto - CSV encodado.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Post('import')
  @ApiOperation({ summary: 'Importa produtos em massa via CSV.' })
  importCsv(@Body() dto: ImportProductsDto) {
    return this.productsService.importCsv(dto.csv);
  }

  /**
   * Detalha a ficha pública de um produto pelo slug (com relacionados).
   *
   * @param slug - Slug do produto.
   */
  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Detalha um produto pelo slug (vitrine).' })
  findBySlug(@Param('slug') slug: string) {
    return this.productsService.findBySlug(slug);
  }

  /**
   * Cria um produto (ADMIN/EDITOR).
   *
   * @param dto - Dados de criação.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Cria um produto.' })
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  /**
   * Atualiza um produto (ADMIN/EDITOR).
   *
   * @param id  - Identificador do produto.
   * @param dto - Campos a atualizar.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um produto.' })
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productsService.update(id, dto);
  }

  /**
   * Remove um produto (ADMIN).
   *
   * @param id - Identificador do produto.
   */
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um produto.' })
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }

  /**
   * Duplica um produto existente (ADMIN/EDITOR).
   *
   * @param id - Identificador do produto-fonte.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplica um produto.' })
  duplicate(@Param('id') id: string) {
    return this.productsService.duplicate(id);
  }

  /**
   * Faz upload de imagens para a galeria do produto (ADMIN/EDITOR).
   *
   * @param id    - Identificador do produto.
   * @param files - Arquivos de imagem (multipart).
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @Post(':id/images')
  @UseInterceptors(FilesInterceptor('files', MAX_IMAGES_PER_UPLOAD))
  @ApiOperation({ summary: 'Envia imagens para o produto.' })
  uploadImages(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.productsService.addImages(id, files);
  }

  /**
   * Adiciona imagens da biblioteca de mídia à galeria sem re-enviar o arquivo.
   *
   * @param id  - Identificador do produto.
   * @param dto - URLs das imagens a vincular.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Post(':id/images/from-url')
  @ApiOperation({ summary: 'Adiciona imagens da biblioteca à galeria.' })
  addImagesByUrl(@Param('id') id: string, @Body() dto: AddImagesByUrlDto) {
    return this.productsService.addImagesByUrl(id, dto);
  }

  /**
   * Reordena a galeria de imagens (ADMIN/EDITOR).
   *
   * @param id  - Identificador do produto.
   * @param dto - Imagens com novas posições.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Patch(':id/images/reorder')
  @ApiOperation({ summary: 'Reordena a galeria do produto.' })
  reorderImages(@Param('id') id: string, @Body() dto: ReorderImagesDto) {
    return this.productsService.reorderImages(id, dto);
  }

  /**
   * Remove uma imagem da galeria (ADMIN/EDITOR).
   *
   * @param id      - Identificador do produto.
   * @param imageId - Identificador da imagem.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Delete(':id/images/:imageId')
  @ApiOperation({ summary: 'Remove uma imagem do produto.' })
  removeImage(@Param('id') id: string, @Param('imageId') imageId: string) {
    return this.productsService.removeImage(id, imageId);
  }
}
