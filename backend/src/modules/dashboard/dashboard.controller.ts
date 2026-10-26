import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { Roles } from '../../common/decorators/roles.decorator';
import { DashboardService } from './dashboard.service';

/**
 * Endpoints do painel administrativo. Restritos a ADMIN/EDITOR.
 */
@ApiTags('dashboard')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /**
   * Retorna as estatísticas consolidadas da loja.
   */
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get('stats')
  @ApiOperation({ summary: 'Estatísticas consolidadas do painel.' })
  getStats() {
    return this.dashboardService.getStats();
  }
}
