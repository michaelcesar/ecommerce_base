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

import { CreateKitDto } from './dto/create-kit.dto';
import { KitQueryDto } from './dto/kit-query.dto';
import { UpdateKitDto } from './dto/update-kit.dto';
import { calcKitPrice, KitsService } from './kits.service';

@ApiTags('kits')
@Controller('kits')
export class KitsController {
  constructor(private readonly kitsService: KitsService) {}

  /** Cria um kit (admin/editor). */
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Post()
  @ApiOperation({ summary: 'Cria um kit.' })
  async create(@Body() dto: CreateKitDto) {
    const kit = await this.kitsService.create(dto);
    return { ...kit, effectivePrice: calcKitPrice(kit) };
  }

  /** Lista kits públicos (vitrine). */
  @Public()
  @Get()
  @ApiOperation({ summary: 'Lista kits (público).' })
  async findAll(@Query() query: KitQueryDto) {
    const result = await this.kitsService.findAll(query);
    return {
      ...result,
      items: result.items.map((k) => ({
        ...k,
        effectivePrice: calcKitPrice(k),
      })),
    };
  }

  /** Detalhe de um kit por slug (vitrine). */
  @Public()
  @Get('slug/:slug')
  @ApiOperation({ summary: 'Busca kit por slug.' })
  async findBySlug(@Param('slug') slug: string) {
    const kit = await this.kitsService.findBySlug(slug);
    return { ...kit, effectivePrice: calcKitPrice(kit) };
  }

  /** Detalhe de um kit por ID. */
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get(':id')
  @ApiOperation({ summary: 'Busca kit por ID (admin).' })
  async findOne(@Param('id') id: string) {
    const kit = await this.kitsService.findOne(id);
    return { ...kit, effectivePrice: calcKitPrice(kit) };
  }

  /** Atualiza um kit (admin/editor). */
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um kit.' })
  async update(@Param('id') id: string, @Body() dto: UpdateKitDto) {
    const kit = await this.kitsService.update(id, dto);
    return { ...kit, effectivePrice: calcKitPrice(kit) };
  }

  /** Remove um kit (admin). */
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um kit.' })
  remove(@Param('id') id: string) {
    return this.kitsService.remove(id);
  }

  /** Adiciona imagem ao kit. */
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Post(':id/images')
  @ApiOperation({ summary: 'Adiciona imagem ao kit.' })
  async addImage(
    @Param('id') id: string,
    @Body() body: { url: string; alt?: string },
  ) {
    const kit = await this.kitsService.addImage(id, body.url, body.alt);
    return { ...kit, effectivePrice: calcKitPrice(kit) };
  }

  /** Remove imagem do kit. */
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Delete(':id/images/:imageId')
  @ApiOperation({ summary: 'Remove imagem do kit.' })
  async removeImage(
    @Param('id') id: string,
    @Param('imageId') imageId: string,
  ) {
    const kit = await this.kitsService.removeImage(id, imageId);
    return { ...kit, effectivePrice: calcKitPrice(kit) };
  }
}
