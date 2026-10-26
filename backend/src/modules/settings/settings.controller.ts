import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UpsertSettingDto } from './dto/upsert-setting.dto';
import { SettingsService } from './settings.service';

/**
 * Endpoints de configurações institucionais. Leituras são públicas (a vitrine
 * consome rodapé/SEO); gravações exigem ADMIN/EDITOR.
 */
@ApiTags('settings')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  /** Lista todas as configurações (público). */
  @Public()
  @Get()
  @ApiOperation({ summary: 'Lista as configurações.' })
  findAll() {
    return this.settingsService.findAll();
  }

  /**
   * Recupera uma configuração pela chave (público).
   *
   * @param key - Chave da configuração.
   */
  @Public()
  @Get(':key')
  @ApiOperation({ summary: 'Detalha uma configuração.' })
  findByKey(@Param('key') key: string) {
    return this.settingsService.findByKey(key);
  }

  /**
   * Cria ou atualiza uma configuração (ADMIN/EDITOR).
   *
   * @param key - Chave da configuração.
   * @param dto - Valor JSON a persistir.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @ApiBearerAuth()
  @Put(':key')
  @ApiOperation({ summary: 'Cria ou atualiza uma configuração.' })
  upsert(@Param('key') key: string, @Body() dto: UpsertSettingDto) {
    return this.settingsService.upsert(key, dto.value);
  }

  /**
   * Remove uma configuração (ADMIN).
   *
   * @param key - Chave da configuração.
   */
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @Delete(':key')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove uma configuração.' })
  remove(@Param('key') key: string) {
    return this.settingsService.remove(key);
  }
}
