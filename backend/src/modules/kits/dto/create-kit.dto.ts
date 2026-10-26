import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import { KitItemInput } from './kit-item.input';

/**
 * Dados de criação de um kit.
 *
 * Um kit agrupa produtos vendidos juntos. O preço de venda pode ser
 * sobrescrito manualmente (`priceOverride`) ou calculado automaticamente como
 * a soma dos preços dos produtos. `compareAtPrice` é o preço riscado para
 * exibir desconto.
 */
export class CreateKitDto {
  @ApiProperty({ example: 'Kit Exemplo Completo' })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiPropertyOptional({ example: 'kit-exemplo-completo' })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiProperty({ example: 'KIT-001' })
  @IsString()
  @MinLength(2)
  sku!: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    example: 499.9,
    description: 'Sobrescreve a soma automática. Nulo = soma dos produtos.',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  priceOverride?: number;

  @ApiPropertyOptional({
    example: 649.9,
    description: 'Preço original riscado.',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  compareAtPrice?: number;

  @ApiPropertyOptional({ enum: ProductStatus, default: ProductStatus.DRAFT })
  @IsEnum(ProductStatus)
  @IsOptional()
  status?: ProductStatus;

  @ApiPropertyOptional({ example: 'Marca Exemplo' })
  @IsString()
  @IsOptional()
  brand?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  categoryId?: string;

  @ApiPropertyOptional({ type: [KitItemInput] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => KitItemInput)
  @IsOptional()
  items?: KitItemInput[];
}
