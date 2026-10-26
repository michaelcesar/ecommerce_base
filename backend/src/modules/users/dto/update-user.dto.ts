import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';

import { CreateUserDto } from './create-user.dto';

/**
 * Dados de atualização parcial de um usuário, incluindo ativação/desativação.
 */
export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ApiPropertyOptional({
    description: 'Ativa ou desativa o acesso do usuário.',
  })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
