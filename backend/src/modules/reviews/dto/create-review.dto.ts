import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsString, IsUUID, Max, MinLength, Min } from 'class-validator';

/** Avaliação de produto (vitrine — fica em PENDING até moderação). */
export class CreateReviewDto {
  @ApiProperty()
  @IsUUID()
  productId!: string;

  @ApiProperty({ minimum: 1, maximum: 5 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @ApiProperty({ minLength: 4 })
  @IsString()
  @MinLength(4)
  body!: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  authorName!: string;
}
