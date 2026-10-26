import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

/**
 * Dados de criação de um tipo de tecido.
 *
 * `description` é opcional e aceita HTML rico (mesmo formato usado nas
 * descrições de produto/categoria/coleção). Tecidos não têm posição
 * manual — a listagem é ordenada por nome.
 */
export class CreateFabricDto {
  @ApiProperty({ example: 'Algodão' })
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name!: string;

  @ApiPropertyOptional({
    description: 'HTML do editor rico. Vazio = sem descrição.',
  })
  @IsString()
  @IsOptional()
  description?: string;
}
