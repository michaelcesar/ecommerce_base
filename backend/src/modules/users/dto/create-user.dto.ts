import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

/**
 * Dados de criação de um usuário operacional (gestão administrativa).
 */
export class CreateUserDto {
  @ApiProperty({ example: 'Maria Operadora' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: 'operador@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'SenhaForte123', minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;

  @ApiPropertyOptional({ enum: UserRole, default: UserRole.EDITOR })
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;
}
