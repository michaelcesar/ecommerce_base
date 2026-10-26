import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

/** Solicitação de reset por e-mail. */
export class RequestResetDto {
  @ApiProperty()
  @IsEmail()
  email!: string;
}
