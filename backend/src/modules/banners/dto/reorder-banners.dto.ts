import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsString } from 'class-validator';

/**
 * Lista ordenada de IDs dos banners — a ordem do array vira a `position` no
 * banco (índice 0 = posição 0, etc.). Banners cujos IDs não constarem aqui
 * permanecem com a posição atual.
 */
export class ReorderBannersDto {
  @ApiProperty({ type: [String], description: 'IDs ordenados.' })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  ids!: string[];
}
