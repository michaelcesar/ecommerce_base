import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class CreateOrderItemDto {
  @ApiProperty({ example: 'cuid-do-produto' })
  @IsString()
  productId!: string;

  @ApiProperty({ example: 'Produto Exemplo' })
  @IsString()
  @MinLength(1)
  productName!: string;

  @ApiProperty({ example: 'M' })
  @IsString()
  @MinLength(1)
  sizeLabel!: string;

  @ApiPropertyOptional({
    example: 'Preto',
    description: 'Cor escolhida (variante).',
  })
  @IsString()
  @IsOptional()
  colorName?: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @Min(1)
  quantity!: number;

  @ApiProperty({ example: 149.9 })
  @IsNumber()
  @IsPositive()
  unitPrice!: number;
}

/**
 * Snapshot do frete escolhido pelo cliente.
 *
 * O backend não recalcula — confia no que vem do carrinho (que acabou de
 * consultar `/shipping/quote`). O valor entra no total do pedido e fica
 * disponível para a equipe gerar a etiqueta certa.
 */
export class CreateOrderShippingDto {
  @ApiProperty({ example: '01310-100' })
  @IsString()
  cep!: string;

  @ApiProperty({ example: 'Correios' })
  @IsString()
  carrier!: string;

  @ApiProperty({ example: 'SEDEX' })
  @IsString()
  service!: string;

  @ApiProperty({ example: 29.9 })
  @IsNumber()
  @Min(0)
  price!: number;

  @ApiProperty({ example: 3 })
  @IsNumber()
  @Min(0)
  deadlineDays!: number;
}

/**
 * Atribuição UTM da sessão. Persistida no pedido para relatórios de canal.
 */
export class OrderUtmDto {
  @ApiPropertyOptional({ example: 'instagram' })
  @IsString()
  @IsOptional()
  source?: string;

  @ApiPropertyOptional({ example: 'organic' })
  @IsString()
  @IsOptional()
  medium?: string;

  @ApiPropertyOptional({ example: 'lancamento-essentials' })
  @IsString()
  @IsOptional()
  campaign?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  content?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  term?: string;
}

export class CreateOrderDto {
  @ApiProperty({ type: [CreateOrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items!: CreateOrderItemDto[];

  @ApiPropertyOptional({
    description: 'Código de cupom aplicado (case-insensitive).',
    example: 'BEMVINDO10',
  })
  @IsString()
  @IsOptional()
  couponCode?: string;

  @ApiPropertyOptional({ type: CreateOrderShippingDto })
  @ValidateNested()
  @Type(() => CreateOrderShippingDto)
  @IsOptional()
  shipping?: CreateOrderShippingDto;

  @ApiPropertyOptional({ type: OrderUtmDto })
  @ValidateNested()
  @Type(() => OrderUtmDto)
  @IsOptional()
  utm?: OrderUtmDto;
}
