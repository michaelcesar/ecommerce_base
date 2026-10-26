import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsUUID } from 'class-validator';

/** Reordena páginas: a posição de cada página passa a ser seu índice na lista. */
export class ReorderPagesDto {
  @ApiProperty({
    type: [String],
    description: 'IDs das páginas na nova ordem desejada.',
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('all', { each: true })
  ids!: string[];
}
