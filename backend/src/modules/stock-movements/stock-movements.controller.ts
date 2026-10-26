import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { AdjustStockDto } from './dto/adjust-stock.dto';
import { StockMovementsService } from './stock-movements.service';

@ApiTags('stock-movements')
@ApiBearerAuth()
@Roles(UserRole.ADMIN, UserRole.EDITOR)
@Controller('stock-movements')
export class StockMovementsController {
  constructor(private readonly stockMovementsService: StockMovementsService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Visão de estoque agregada por produto.' })
  overview(
    @Query() query: PaginationQueryDto,
    @Query('search') search?: string,
    @Query('productId') productId?: string,
  ) {
    return this.stockMovementsService.overview(query, search, productId);
  }

  @Get()
  @ApiOperation({ summary: 'Lista a auditoria de estoque.' })
  list(
    @Query() query: PaginationQueryDto,
    @Query('productId') productId?: string,
  ) {
    return this.stockMovementsService.findAll(query, productId);
  }

  @Post('adjust')
  @ApiOperation({ summary: 'Ajusta o estoque de uma variante (com motivo).' })
  adjust(@Body() dto: AdjustStockDto, @CurrentUser('id') authorId: string) {
    return this.stockMovementsService.adjust(dto, authorId);
  }
}
