import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsString, Min, MinLength } from 'class-validator';

/** Registra uma busca feita na vitrine (vai para analytics). */
export class LogSearchDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  term!: string;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  resultCount!: number;
}
