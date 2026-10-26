import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MinLength } from 'class-validator';

/** Variação de cor de um produto. */
export class ProductColorInput {
  @ApiProperty({ example: 'Preto' })
  @IsString()
  @MinLength(1)
  name!: string;

  @ApiPropertyOptional({
    example: '#000000',
    description: 'Código hex da cor.',
  })
  @IsString()
  @Matches(/^#[0-9A-Fa-f]{6}$/, {
    message: 'hexCode deve ser um hex válido (#RRGGBB).',
  })
  @IsOptional()
  hexCode?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  position?: number;
}
