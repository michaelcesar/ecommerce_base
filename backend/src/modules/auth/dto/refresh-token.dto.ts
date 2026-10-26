import { ApiProperty } from '@nestjs/swagger';
import { IsJWT } from 'class-validator';

/**
 * Payload para renovação de sessão a partir de um refresh token válido.
 */
export class RefreshTokenDto {
  @ApiProperty({ description: 'Refresh token emitido no login.' })
  @IsJWT()
  refreshToken!: string;
}
