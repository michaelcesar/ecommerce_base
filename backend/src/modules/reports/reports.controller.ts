import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { LogSearchDto } from './dto/log-search.dto';
import { ReportsService } from './reports.service';

@ApiTags('reports')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  /**
   * Captura buscas da vitrine para alimentar o relatório de "top buscas
   * sem resultado". Endpoint público porque a vitrine não exige login.
   *
   * @param dto - Termo e contagem de resultados.
   */
  @Public()
  @Post('search-log')
  logSearch(@Body() dto: LogSearchDto) {
    return this.reportsService.logSearch(dto.term, dto.resultCount);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get('sales')
  @ApiOperation({ summary: 'Relatório de vendas (KPIs + top produtos).' })
  sales(@Query('days') days?: string) {
    return this.reportsService.sales(days ? Number(days) : undefined);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get('stock')
  @ApiOperation({ summary: 'Relatório de estoque (ruptura + slow movers).' })
  stock(@Query('threshold') threshold?: string, @Query('days') days?: string) {
    return this.reportsService.stock(
      threshold ? Number(threshold) : undefined,
      days ? Number(days) : undefined,
    );
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get('customers')
  @ApiOperation({ summary: 'Relatório de clientes (LTV + recompra).' })
  customers(@Query('months') months?: string) {
    return this.reportsService.customers(months ? Number(months) : undefined);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get('geography')
  @ApiOperation({ summary: 'Receita e pedidos por UF (heatmap).' })
  geography(@Query('days') days?: string) {
    return this.reportsService.geography(days ? Number(days) : undefined);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get('basket')
  @ApiOperation({ summary: 'Pares de produtos comprados juntos.' })
  basket(@Query('days') days?: string, @Query('limit') limit?: string) {
    return this.reportsService.basketAnalysis(
      days ? Number(days) : undefined,
      limit ? Number(limit) : undefined,
    );
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get('top-searches')
  @ApiOperation({ summary: 'Top termos buscados sem resultado.' })
  topSearches(@Query('days') days?: string, @Query('limit') limit?: string) {
    return this.reportsService.topSearchesWithoutResult(
      days ? Number(days) : undefined,
      limit ? Number(limit) : undefined,
    );
  }
}
