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
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

import { CollectionsService } from './collections.service';
import { CreateCollectionDto } from './dto/create-collection.dto';
import { UpdateCollectionDto } from './dto/update-collection.dto';

/**
 * Endpoints de coleções. Leituras públicas; escritas exigem ADMIN/EDITOR.
 */
@ApiTags('collections')
@Controller('collections')
export class CollectionsController {
  constructor(private readonly collectionsService: CollectionsService) {}

  /**
   * Lista coleções paginadas (público).
   *
   * @param query - Paginação e busca.
   */
  @Public()
  @Get()
  @ApiOperation({ summary: 'Lista coleções.' })
  findAll(@Query() query: PaginationQueryDto) {
    return this.collectionsService.findAll(query);
  }

  /**
   * Detalha uma coleção pelo identificador (público).
   *
   * @param id - Identificador da coleção.
   */
  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Detalha uma coleção.' })
  findOne(@Param('id') id: string) {
    return this.collectionsService.findOne(id);
  }

  /**
   * Cria uma coleção (ADMIN/EDITOR).
   *
   * @param dto - Dados de criação.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Cria uma coleção.' })
  create(@Body() dto: CreateCollectionDto) {
    return this.collectionsService.create(dto);
  }

  /**
   * Atualiza uma coleção (ADMIN/EDITOR).
   *
   * @param id  - Identificador da coleção.
   * @param dto - Campos a atualizar.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza uma coleção.' })
  update(@Param('id') id: string, @Body() dto: UpdateCollectionDto) {
    return this.collectionsService.update(id, dto);
  }

  /**
   * Remove uma coleção (ADMIN).
   *
   * @param id - Identificador da coleção.
   */
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove uma coleção.' })
  remove(@Param('id') id: string) {
    return this.collectionsService.remove(id);
  }
}
