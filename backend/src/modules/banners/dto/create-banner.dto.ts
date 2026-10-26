import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

/**
 * Dados de criação de um banner promocional da home.
 *
 * O banner é puramente visual — somente `imageUrl` é obrigatório; título e
 * subtítulo permanecem opcionais por compatibilidade com integrações antigas,
 * mas a UI nova não os expõe. A posição é gerenciada por arrastar-e-soltar
 * na listagem (rota `PATCH /banners/reorder`).
 */
export class CreateBannerDto {
  @ApiPropertyOptional({ example: 'Nova coleção Essentials' })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional({
    example: 'O essencial, elevado ao premium.',
    description: 'Descrição interna do destaque (máximo 64 caracteres).',
    maxLength: 64,
  })
  @IsString()
  @MaxLength(64)
  @IsOptional()
  subtitle?: string;

  @ApiProperty({ description: 'URL pública da imagem do banner (desktop).' })
  @IsString()
  imageUrl!: string;

  @ApiPropertyOptional({
    description: 'URL pública da imagem do banner (tablet).',
  })
  @IsString()
  @IsOptional()
  tabletImageUrl?: string;

  @ApiPropertyOptional({
    description: 'URL pública da imagem do banner (mobile, vertical).',
  })
  @IsString()
  @IsOptional()
  mobileImageUrl?: string;

  @ApiPropertyOptional({
    description:
      'Link de destino — aceita caminho interno (/produtos…) ou URL absoluta.',
    example: '/produtos?collection=verao',
  })
  @IsString()
  @IsOptional()
  linkUrl?: string;

  @ApiPropertyOptional({ default: 0, minimum: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  position?: number;

  @ApiPropertyOptional({ default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
