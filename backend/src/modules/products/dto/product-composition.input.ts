import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

/**
 * Linha da tabela de composição da peça (material e seu percentual).
 */
export class ProductCompositionInput {
  @ApiProperty({ example: 'Algodão' })
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  material!: string;

  @ApiProperty({ example: 80, minimum: 1, maximum: 100 })
  @IsInt()
  @Min(1)
  @Max(100)
  percentage!: number;
}
