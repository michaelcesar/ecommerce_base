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
import { ReorderPagesDto } from './dto/reorder-pages.dto';
import { UpsertPageDto } from './dto/upsert-page.dto';
import { PagesService } from './pages.service';

@ApiTags('pages')
@Controller('pages')
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Lista páginas publicadas.' })
  listPublic() {
    return this.pagesService.list(true);
  }

  @Public()
  @Get('slug/:slug')
  @ApiOperation({ summary: 'Detalha uma página publicada.' })
  getPublic(@Param('slug') slug: string) {
    return this.pagesService.getBySlug(slug, true);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get('admin')
  @ApiOperation({ summary: 'Lista todas as páginas (admin).' })
  listAll(@Query() query: PaginationQueryDto) {
    return this.pagesService.listAdmin(query);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get(':id')
  @ApiOperation({ summary: 'Detalha uma página por id (admin).' })
  getOne(@Param('id') id: string) {
    return this.pagesService.getById(id);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Post()
  @ApiOperation({ summary: 'Cria uma página.' })
  create(@Body() dto: UpsertPageDto) {
    return this.pagesService.upsert(dto);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Patch('reorder')
  @ApiOperation({ summary: 'Reordena as páginas (posição = índice).' })
  reorder(@Body() dto: ReorderPagesDto) {
    return this.pagesService.reorder(dto.ids);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza uma página.' })
  update(@Param('id') id: string, @Body() dto: UpsertPageDto) {
    return this.pagesService.upsert(dto);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove uma página.' })
  remove(@Param('id') id: string) {
    return this.pagesService.remove(id);
  }
}
