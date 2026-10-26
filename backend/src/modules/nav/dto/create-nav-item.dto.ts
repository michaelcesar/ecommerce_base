import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, IsUUID, Min } from 'class-validator';

/**
 * Payload para criação de um item de menu.
 *
 * Um item de topo (parentId nulo) pode ter featuredCollection1Id e
 * featuredCollection2Id. Um subitem deve ter categoryId ou collectionId
 * para gerar o href automaticamente, ou um href personalizado.
 */
export class CreateNavItemDto {
  @ApiProperty({ example: 'Categoria Exemplo' })
  @IsString()
  label!: string;

  @ApiPropertyOptional({ example: '/produtos?sort=newest' })
  @IsOptional()
  @IsString()
  href?: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;

  @ApiPropertyOptional({ description: 'ID do item pai (nulo = item de topo).' })
  @IsOptional()
  @IsUUID()
  parentId?: string;

  @ApiPropertyOptional({ description: 'Categoria vinculada ao subitem.' })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({ description: 'Coleção vinculada ao subitem.' })
  @IsOptional()
  @IsUUID()
  collectionId?: string;

  @ApiPropertyOptional({
    description: 'Primeira coleção em destaque (card no mega menu).',
  })
  @IsOptional()
  @IsUUID()
  featuredCollection1Id?: string;

  @ApiPropertyOptional({
    description: 'Segunda coleção em destaque (card no mega menu).',
  })
  @IsOptional()
  @IsUUID()
  featuredCollection2Id?: string;
}
