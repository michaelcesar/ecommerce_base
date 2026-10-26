import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';

/**
 * Dados de criação de uma categoria.
 *
 * O `slug` é opcional: quando ausente, é derivado do nome pelo serviço.
 */
export class CreateCategoryDto {
  @ApiProperty({ example: 'Categoria Exemplo' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name!: string;

  @ApiPropertyOptional({ example: 'categoria-exemplo' })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiPropertyOptional({
    example:
      'Peças de malha de alta gramatura, com modelagem urbana e acabamento premium para o dia a dia.',
  })
  @IsString()
  @IsOptional()
  @MinLength(64)
  description?: string;

  @ApiPropertyOptional({
    description: 'URL pública do banner vertical (~4:5) da categoria.',
  })
  @IsUrl({ require_tld: false })
  @IsOptional()
  bannerUrl?: string;
}
