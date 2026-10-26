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
import { CreateFabricDto } from './dto/create-fabric.dto';
import { FabricsService } from './fabrics.service';
import { UpdateFabricDto } from './dto/update-fabric.dto';

/**
 * Endpoints de tipos de tecido. A listagem é pública (alimenta as opções de
 * badge no formulário de produto); a gestão é restrita a ADMIN/EDITOR.
 */
@ApiTags('fabrics')
@Controller('fabrics')
export class FabricsController {
  constructor(private readonly fabricsService: FabricsService) {}

  /**
   * Lista todos os tecidos (público).
   *
   * @param query - Paginação.
   */
  @Public()
  @Get()
  @ApiOperation({ summary: 'Lista os tipos de tecido.' })
  findAll(@Query() query: PaginationQueryDto) {
    return this.fabricsService.findAll(query);
  }

  /**
   * Cria um tecido (ADMIN/EDITOR).
   *
   * @param dto - Dados de criação.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Cria um tipo de tecido.' })
  create(@Body() dto: CreateFabricDto) {
    return this.fabricsService.create(dto);
  }

  /**
   * Atualiza um tecido (ADMIN/EDITOR).
   *
   * @param id  - Identificador do tecido.
   * @param dto - Campos a atualizar.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um tipo de tecido.' })
  update(@Param('id') id: string, @Body() dto: UpdateFabricDto) {
    return this.fabricsService.update(id, dto);
  }

  /**
   * Remove um tecido (ADMIN).
   *
   * @param id - Identificador do tecido.
   */
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um tipo de tecido.' })
  remove(@Param('id') id: string) {
    return this.fabricsService.remove(id);
  }
}
