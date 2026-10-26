import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuditService } from './audit.service';

@ApiTags('audit')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@Controller('audit-logs')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @ApiOperation({ summary: 'Lista o audit log (paginação + filtros).' })
  list(
    @Query() query: PaginationQueryDto,
    @Query('entity') entity?: string,
    @Query('authorId') authorId?: string,
  ) {
    return this.auditService.list({
      page: query.page,
      limit: query.limit,
      entity,
      authorId,
    });
  }
}
