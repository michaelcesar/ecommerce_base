import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

/** Código TOTP de 6 dígitos. */
export class TokenDto {
  @ApiProperty({ example: '123456' })
  @IsString()
  @Length(6, 6)
  token!: string;
}
