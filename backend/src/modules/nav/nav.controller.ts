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
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateNavItemDto } from './dto/create-nav-item.dto';
import { ReorderNavItemsDto } from './dto/reorder-nav-items.dto';
import { UpdateNavItemDto } from './dto/update-nav-item.dto';
import { NavService } from './nav.service';

@ApiTags('nav')
@Controller('nav')
export class NavController {
  constructor(private readonly navService: NavService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Árvore de navegação pública da vitrine.' })
  getTree() {
    return this.navService.getPublicTree();
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get('admin')
  @ApiOperation({ summary: 'Lista todos os itens de menu (admin).' })
  listAll() {
    return this.navService.listAll();
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Post()
  @ApiOperation({ summary: 'Cria um item de menu.' })
  create(@Body() dto: CreateNavItemDto) {
    return this.navService.create(dto);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Patch('reorder')
  @ApiOperation({ summary: 'Reordena itens de menu.' })
  reorder(@Body() dto: ReorderNavItemsDto) {
    return this.navService.reorder(dto.ids);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um item de menu.' })
  update(@Param('id') id: string, @Body() dto: UpdateNavItemDto) {
    return this.navService.update(id, dto);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um item de menu (cascateia subitens).' })
  remove(@Param('id') id: string) {
    return this.navService.remove(id);
  }
}
