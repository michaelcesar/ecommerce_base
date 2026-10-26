import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PageFooterGroup } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';

/** Cria/atualiza uma página institucional (Sobre, Trocas, Política…). */
export class UpsertPageDto {
  @ApiProperty({ example: 'sobre' })
  @IsString()
  @Matches(/^[a-z0-9-]+$/, {
    message: 'Use só letras minúsculas, números e hífens.',
  })
  slug!: string;

  @ApiProperty({ example: 'Sobre a marca' })
  @IsString()
  @MinLength(2)
  title!: string;

  @ApiProperty({ description: 'Conteúdo em HTML (editor de texto rico).' })
  @IsString()
  @MinLength(2)
  content!: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  position?: number;

  @ApiPropertyOptional({ enum: PageFooterGroup })
  @IsEnum(PageFooterGroup)
  @IsOptional()
  footerGroup?: PageFooterGroup;
}
