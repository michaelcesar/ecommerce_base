import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Min, MinLength } from 'class-validator';

/**
 * Entrada de uma variante de estoque (combinação tamanho × cor) do produto.
 *
 * Referencia o tamanho pelo rótulo (`sizeLabel`) e a cor pelo nome
 * (`colorName`) — ambos devem existir nas listas de tamanhos/cores do produto;
 * o serviço resolve os IDs e materializa o {@link ProductVariant}.
 */
export class ProductVariantInput {
  @ApiProperty({ example: 'M' })
  @IsString()
  @MinLength(1)
  sizeLabel!: string;

  @ApiProperty({ example: 'Preto' })
  @IsString()
  @MinLength(1)
  colorName!: string;

  @ApiProperty({ example: 10, minimum: 0 })
  @IsInt()
  @Min(0)
  quantity!: number;
}
