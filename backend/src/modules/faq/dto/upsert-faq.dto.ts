import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class UpsertFaqDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  question!: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  answer!: string;

  @ApiPropertyOptional({ example: 'Trocas' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  position?: number;

  @ApiPropertyOptional({ default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
