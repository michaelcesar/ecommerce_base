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

import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { UpsertWebhookDto } from './dto/upsert-webhook.dto';
import { WebhooksService } from './webhooks.service';

@ApiTags('webhooks')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Get()
  @ApiOperation({ summary: 'Lista webhooks de saída.' })
  list(@Query() query: PaginationQueryDto) {
    return this.webhooksService.list(query);
  }

  @Post()
  @ApiOperation({ summary: 'Cria um webhook (gera segredo se omitido).' })
  create(@Body() dto: UpsertWebhookDto) {
    return this.webhooksService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um webhook.' })
  update(@Param('id') id: string, @Body() dto: UpsertWebhookDto) {
    return this.webhooksService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um webhook.' })
  remove(@Param('id') id: string) {
    return this.webhooksService.remove(id);
  }
}
