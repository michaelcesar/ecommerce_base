import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsString, Min } from 'class-validator';

export class KitItemInput {
  @ApiProperty({ description: 'ID do produto a incluir no kit.' })
  @IsString()
  productId!: string;

  @ApiProperty({ example: 1, minimum: 1 })
  @IsNumber()
  @Min(1)
  quantity!: number;

  @ApiPropertyOptional({ example: 0 })
  @IsNumber()
  @Min(0)
  position?: number;
}
