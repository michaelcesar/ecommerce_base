import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

/**
 * Atualização do próprio perfil (auto-serviço).
 *
 * Restrita ao subconjunto de campos que o usuário pode editar — `role` e
 * `isActive` ficam fora porque exigem permissão administrativa via
 * {@link UpdateUserDto}.
 */
export class UpdateProfileDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @MinLength(2)
  name?: string;

  @ApiPropertyOptional()
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ description: 'URL pública da foto de perfil.' })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  avatarUrl?: string;
}
