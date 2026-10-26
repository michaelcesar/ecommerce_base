import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import { ProductColorInput } from './product-color.input';
import { ProductCompositionInput } from './product-composition.input';
import { ProductSizeInput } from './product-size.input';
import { ProductVariantInput } from './product-variant.input';

/**
 * Dados de criação de um produto.
 *
 * Agrega atributos comerciais (preço, SKU, status), técnicos (tecido,
 * modelagem, cuidados) e suas variações aninhadas (tamanhos e composição), além
 * dos vínculos com categoria e coleções. O slug é derivado quando ausente.
 */
export class CreateProductDto {
  @ApiProperty({ example: 'Produto Exemplo Essential' })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiPropertyOptional({ example: 'produto-exemplo-essential' })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiProperty({ example: 'SKU-001' })
  @IsString()
  @MinLength(2)
  sku!: string;

  @ApiProperty({ example: 'Malha pesada com caimento amplo.' })
  @IsString()
  @MinLength(10)
  description!: string;

  @ApiProperty({ example: 249.9, minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price!: number;

  @ApiPropertyOptional({ enum: ProductStatus, default: ProductStatus.DRAFT })
  @IsEnum(ProductStatus)
  @IsOptional()
  status?: ProductStatus;

  @ApiProperty({ description: 'Identificador da categoria.' })
  @IsString()
  categoryId!: string;

  @ApiPropertyOptional({ example: '100% algodão penteado 30.1' })
  @IsString()
  @IsOptional()
  fabric?: string;

  @ApiPropertyOptional({
    example: 249.9,
    description: 'Preço original riscado. Nulo = sem promoção.',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  compareAtPrice?: number;

  @ApiPropertyOptional({ example: 'Marca Exemplo' })
  @IsString()
  @IsOptional()
  brand?: string;

  @ApiPropertyOptional({ type: [String], example: ['exemplo', 'destaque'] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @ApiPropertyOptional({ example: 'Lavar à mão, não usar alvejante.' })
  @IsString()
  @IsOptional()
  careInstructions?: string;

  @ApiPropertyOptional({
    example: 'Tecido dupla face, costura reforçada, zíper YKK.',
  })
  @IsString()
  @IsOptional()
  technicalInfo?: string;

  @ApiPropertyOptional({ type: [ProductColorInput] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductColorInput)
  @IsOptional()
  colors?: ProductColorInput[];

  @ApiPropertyOptional({ type: [ProductSizeInput] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductSizeInput)
  @IsOptional()
  sizes?: ProductSizeInput[];

  @ApiPropertyOptional({
    type: [ProductVariantInput],
    description: 'Matriz de estoque por tamanho × cor.',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductVariantInput)
  @IsOptional()
  variants?: ProductVariantInput[];

  @ApiPropertyOptional({ type: [ProductCompositionInput] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductCompositionInput)
  @IsOptional()
  composition?: ProductCompositionInput[];

  @ApiPropertyOptional({
    type: [String],
    description: 'Identificadores das coleções vinculadas.',
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  collectionIds?: string[];

  @ApiPropertyOptional({
    example: 350,
    minimum: 1,
    description: 'Peso da peça embalada em **gramas**.',
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  weightGrams?: number;

  @ApiPropertyOptional({
    example: 20,
    minimum: 1,
    description: 'Largura da embalagem em **cm**.',
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  widthCm?: number;

  @ApiPropertyOptional({
    example: 3,
    minimum: 1,
    description: 'Altura da embalagem em **cm**.',
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  heightCm?: number;

  @ApiPropertyOptional({
    example: 30,
    minimum: 1,
    description: 'Comprimento da embalagem em **cm**.',
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  lengthCm?: number;
}
