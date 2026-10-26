import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

/**
 * Nova posição de uma imagem na galeria.
 */
export class ImagePosition {
  @ApiProperty()
  @IsString()
  id!: string;

  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  position!: number;
}

/**
 * Reordenação da galeria: lista completa de imagens com suas novas posições.
 */
export class ReorderImagesDto {
  @ApiProperty({ type: [ImagePosition] })
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => ImagePosition)
  images!: ImagePosition[];
}
