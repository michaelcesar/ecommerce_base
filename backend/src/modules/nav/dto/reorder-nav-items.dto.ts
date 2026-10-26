import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsUUID } from 'class-validator';

/** Lista ordenada de IDs para reposicionar os itens de menu. */
export class ReorderNavItemsDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsUUID(undefined, { each: true })
  ids!: string[];
}
