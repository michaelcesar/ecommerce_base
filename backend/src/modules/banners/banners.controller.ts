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
import { BannersService } from './banners.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { ReorderBannersDto } from './dto/reorder-banners.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';

/**
 * Endpoints de banners. A vitrine consome apenas os ativos; a gestão completa
 * é restrita a ADMIN/EDITOR.
 */
@ApiTags('banners')
@Controller('banners')
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  /** Lista os banners ativos para a home (público). */
  @Public()
  @Get('active')
  @ApiOperation({ summary: 'Lista banners ativos (vitrine).' })
  findActive() {
    return this.bannersService.findActive();
  }

  /**
   * Lista todos os banners (gestão).
   *
   * @param query - Paginação.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Get()
  @ApiOperation({ summary: 'Lista todos os banners (CMS).' })
  findAll(@Query() query: PaginationQueryDto) {
    return this.bannersService.findAll(query);
  }

  /**
   * Cria um banner (ADMIN/EDITOR).
   *
   * @param dto - Dados de criação.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Cria um banner.' })
  create(@Body() dto: CreateBannerDto) {
    return this.bannersService.create(dto);
  }

  /**
   * Reordena os banners (ADMIN/EDITOR). Registrado **antes** de `:id` para
   * evitar conflito de rota com `PATCH /banners/:id`.
   *
   * @param dto - Lista ordenada de IDs.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Patch('reorder')
  @ApiOperation({ summary: 'Reordena os banners conforme a lista de IDs.' })
  reorder(@Body() dto: ReorderBannersDto) {
    return this.bannersService.reorder(dto.ids);
  }

  /**
   * Atualiza um banner (ADMIN/EDITOR).
   *
   * @param id  - Identificador do banner.
   * @param dto - Campos a atualizar.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um banner.' })
  update(@Param('id') id: string, @Body() dto: UpdateBannerDto) {
    return this.bannersService.update(id, dto);
  }

  /**
   * Remove um banner (ADMIN).
   *
   * @param id - Identificador do banner.
   */
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um banner.' })
  remove(@Param('id') id: string) {
    return this.bannersService.remove(id);
  }
}
