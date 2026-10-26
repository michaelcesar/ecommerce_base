import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { CreateStockAlertDto } from './dto/create-stock-alert.dto';
import { StockAlertsService } from './stock-alerts.service';

@ApiTags('stock-alerts')
@Controller('stock-alerts')
export class StockAlertsController {
  constructor(private readonly stockAlertsService: StockAlertsService) {}

  @Public()
  @Post()
  @ApiOperation({ summary: 'Cadastra um aviso "me avise quando chegar".' })
  create(@Body() dto: CreateStockAlertDto) {
    return this.stockAlertsService.create(dto);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get()
  @ApiOperation({ summary: 'Lista alertas (padrão: apenas pendentes).' })
  findAll(
    @Query() query: PaginationQueryDto,
    @Query('onlyPending') onlyPending = 'true',
  ) {
    return this.stockAlertsService.findAll(query, onlyPending !== 'false');
  }
}
