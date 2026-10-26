import { ApiPropertyOptional } from '@nestjs/swagger';
import { ProductStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';

import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

/**
 * Ordenações suportadas na listagem de produtos.
 */
export enum ProductSort {
  NEWEST = 'newest',
  PRICE_ASC = 'price_asc',
  PRICE_DESC = 'price_desc',
  NAME_ASC = 'name_asc',
}

/**
 * Filtros e ordenação da listagem de produtos, sobre a base de paginação.
 */
export class ProductQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filtra pelo slug da categoria.' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ description: 'Filtra pelo slug da coleção.' })
  @IsString()
  @IsOptional()
  collection?: string;

  @ApiPropertyOptional({
    description:
      'Tamanhos separados por vírgula (ex.: "P,M,GG") — produto precisa ter ao menos uma das variantes nesses tamanhos.',
  })
  @IsString()
  @IsOptional()
  sizes?: string;

  @ApiPropertyOptional({
    description: 'Preço mínimo (R$). Aceita decimal.',
    minimum: 0,
  })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  minPrice?: number;

  @ApiPropertyOptional({
    description: 'Preço máximo (R$). Aceita decimal.',
    minimum: 0,
  })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  maxPrice?: number;

  @ApiPropertyOptional({ enum: ProductStatus })
  @IsEnum(ProductStatus)
  @IsOptional()
  status?: ProductStatus;

  @ApiPropertyOptional({ enum: ProductSort, default: ProductSort.NEWEST })
  @IsEnum(ProductSort)
  @IsOptional()
  sort?: ProductSort = ProductSort.NEWEST;
}
