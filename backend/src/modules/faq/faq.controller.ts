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
import { UpsertFaqDto } from './dto/upsert-faq.dto';
import { FaqService } from './faq.service';

@ApiTags('faq')
@Controller('faq')
export class FaqController {
  constructor(private readonly faqService: FaqService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Lista perguntas ativas (vitrine).' })
  listPublic() {
    return this.faqService.list(true);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get('admin')
  @ApiOperation({ summary: 'Lista todas as perguntas (admin).' })
  listAll(@Query() query: PaginationQueryDto) {
    return this.faqService.listAdmin(query);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Post()
  @ApiOperation({ summary: 'Cria uma pergunta.' })
  create(@Body() dto: UpsertFaqDto) {
    return this.faqService.create(dto);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza uma pergunta.' })
  update(@Param('id') id: string, @Body() dto: UpsertFaqDto) {
    return this.faqService.update(id, dto);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove uma pergunta.' })
  remove(@Param('id') id: string) {
    return this.faqService.remove(id);
  }
}
