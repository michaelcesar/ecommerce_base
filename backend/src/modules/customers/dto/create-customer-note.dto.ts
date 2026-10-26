import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

/** Nota livre adicionada por um membro do time. */
export class CreateCustomerNoteDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  body!: string;
}
