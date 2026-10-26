import { ApiProperty } from '@nestjs/swagger';
import { IsDefined } from 'class-validator';

/**
 * Corpo para criação/atualização de uma configuração.
 *
 * O `value` é JSON arbitrário (texto, objeto, lista), o que torna o mecanismo
 * flexível para conteúdo institucional (rodapé, redes sociais, SEO padrão).
 */
export class UpsertSettingDto {
  @ApiProperty({
    description: 'Valor JSON da configuração.',
    example: { instagram: 'https://instagram.com/ecommercebase' },
  })
  @IsDefined()
  value!: unknown;
}
