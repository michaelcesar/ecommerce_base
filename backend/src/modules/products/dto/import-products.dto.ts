import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

/**
 * Import CSV de produtos em massa.
 *
 * O CSV deve ter cabeçalho com pelo menos: `name,sku,description,price,
 * categorySlug`. Colunas adicionais opcionais: `compareAtPrice`, `brand`,
 * `status`, `weightGrams`, `widthCm`, `heightCm`, `lengthCm`, `tags`
 * (separadas por `|`). Linhas com `sku` já existente são **atualizadas**.
 */
export class ImportProductsDto {
  @ApiProperty({ description: 'Conteúdo do arquivo CSV (incluindo header).' })
  @IsString()
  @MinLength(10)
  csv!: string;
}
