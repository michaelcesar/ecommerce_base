import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

/**
 * Dados para criação de uma conta de cliente (vitrine).
 *
 * Contas operacionais do CMS (ADMIN/EDITOR) não são criadas por aqui; elas são
 * gerenciadas pelo módulo de usuários, restrito a administradores.
 */
export class RegisterDto {
  @ApiProperty({ example: 'João da Silva' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: 'cliente@email.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'SenhaForte123', minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;
}
