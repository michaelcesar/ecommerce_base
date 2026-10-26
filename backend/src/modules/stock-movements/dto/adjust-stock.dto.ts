import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';

/**
 * Ajuste manual de estoque (admin).
 *
 * `delta` positivo = entrada; negativo = saída. `reason` é obrigatório para
 * deixar trilha de auditoria honesta (compra de matéria, perda, troca…).
 */
export class AdjustStockDto {
  @ApiProperty()
  @IsUUID()
  productId!: string;

  @ApiProperty()
  @IsString()
  sizeLabel!: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  colorName?: string;

  @ApiProperty({ description: 'Positivo = entrada; negativo = saída.' })
  @Type(() => Number)
  @IsInt()
  delta!: number;

  @ApiProperty({ minLength: 3 })
  @IsString()
  @MinLength(3)
  reason!: string;
}
