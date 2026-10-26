import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

/**
 * Definição de uma variação de tamanho ao criar/atualizar um produto.
 *
 * O tamanho é apenas o rótulo; o estoque é controlado por variante
 * (tamanho × cor) via {@link ProductVariantInput}.
 */
export class ProductSizeInput {
  @ApiProperty({ example: 'M' })
  @IsString()
  @MinLength(1)
  @MaxLength(12)
  label!: string;
}
