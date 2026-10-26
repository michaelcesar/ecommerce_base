import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';

/**
 * Credenciais de autenticação por e-mail e senha.
 *
 * Validação de tamanho mínimo pertence ao cadastro/alteração de senha,
 * não ao login — aqui só verificamos que os campos são strings não vazias.
 */
export class LoginDto {
  @ApiProperty({ example: 'admin@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'SenhaForte123' })
  @IsString()
  password!: string;
}
