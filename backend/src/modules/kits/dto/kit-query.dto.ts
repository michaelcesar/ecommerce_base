import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { ProductStatus } from '@prisma/client';

import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

/** Parâmetros de listagem de kits: paginação + filtro de status. */
export class KitQueryDto extends PaginationQueryDto {
  /** Filtra pelo status do kit (opcional; omitir retorna todos). */
  @ApiPropertyOptional({ enum: ProductStatus })
  @IsEnum(ProductStatus)
  @IsOptional()
  status?: ProductStatus;
}
