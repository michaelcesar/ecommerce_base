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

import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

/**
 * Endpoints de categorias.
 *
 * Leituras são públicas (vitrine); escritas exigem papel ADMIN ou EDITOR.
 */
@ApiTags('categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  /**
   * Lista categorias paginadas (público).
   *
   * @param query - Paginação e busca.
   */
  @Public()
  @Get()
  @ApiOperation({ summary: 'Lista categorias.' })
  findAll(@Query() query: PaginationQueryDto) {
    return this.categoriesService.findAll(query);
  }

  /**
   * Detalha uma categoria pelo identificador (público).
   *
   * @param id - Identificador da categoria.
   */
  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Detalha uma categoria.' })
  findOne(@Param('id') id: string) {
    return this.categoriesService.findOne(id);
  }

  /**
   * Cria uma categoria (ADMIN/EDITOR).
   *
   * @param dto - Dados de criação.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Cria uma categoria.' })
  create(@Body() dto: CreateCategoryDto) {
    return this.categoriesService.create(dto);
  }

  /**
   * Atualiza uma categoria (ADMIN/EDITOR).
   *
   * @param id  - Identificador da categoria.
   * @param dto - Campos a atualizar.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza uma categoria.' })
  update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.categoriesService.update(id, dto);
  }

  /**
   * Remove uma categoria (ADMIN).
   *
   * @param id - Identificador da categoria.
   */
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove uma categoria.' })
  remove(@Param('id') id: string) {
    return this.categoriesService.remove(id);
  }
}
