import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

/** Envio em massa (admin). */
export class BroadcastDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  subject!: string;

  @ApiProperty({ description: 'Corpo em HTML (template inline).' })
  @IsString()
  @MinLength(2)
  html!: string;
}
