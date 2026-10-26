import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

/**
 * Perfil público do usuário retornado nas respostas de autenticação.
 */
export class AuthUserView {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  email!: string;

  @ApiProperty({ enum: UserRole })
  role!: UserRole;

  @ApiProperty({ nullable: true, description: 'URL da foto de perfil.' })
  avatarUrl!: string | null;
}

/**
 * Resposta de autenticação: par de tokens e o perfil do usuário.
 */
export class AuthResponse {
  @ApiProperty()
  accessToken!: string;

  @ApiProperty()
  refreshToken!: string;

  @ApiProperty({ type: AuthUserView })
  user!: AuthUserView;
}
