import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

/**
 * Dados de criação de uma marca.
 *
 * `name` é obrigatório; `description` é opcional e aceita HTML rico
 * (mesmo formato usado nas descrições de produto/categoria/coleção).
 * Marcas não têm posição manual — a listagem é ordenada por nome.
 */
export class CreateBrandDto {
  @ApiProperty({ example: 'Marca Exemplo' })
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
