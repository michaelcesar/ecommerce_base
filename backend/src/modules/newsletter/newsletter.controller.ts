import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { BroadcastDto } from './dto/broadcast.dto';
import { SubscribeNewsletterDto } from './dto/subscribe.dto';
import { NewsletterService } from './newsletter.service';

@ApiTags('newsletter')
@Controller('newsletter')
export class NewsletterController {
  constructor(private readonly newsletterService: NewsletterService) {}

  @Public()
  @Post('subscribe')
  @ApiOperation({ summary: 'Inscreve um e-mail (idempotente).' })
  subscribe(@Body() dto: SubscribeNewsletterDto) {
    return this.newsletterService.subscribe(dto);
  }

  @Public()
  @Delete('unsubscribe/:email')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Cancela inscrição (idempotente).' })
  unsubscribe(@Param('email') email: string) {
    return this.newsletterService.unsubscribe(email);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get()
  @ApiOperation({ summary: 'Lista assinantes ativos.' })
  list(@Query() query: PaginationQueryDto) {
    return this.newsletterService.list(query, true);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Post('broadcast')
  @ApiOperation({ summary: 'Dispara envio em massa.' })
  broadcast(@Body() dto: BroadcastDto) {
    return this.newsletterService.broadcast(dto);
  }
}
