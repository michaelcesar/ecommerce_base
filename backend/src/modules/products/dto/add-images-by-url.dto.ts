import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsString } from 'class-validator';

/**
 * Adiciona à galeria do produto imagens já existentes na biblioteca de mídia,
 * referenciando-as por URL em vez de re-enviar o arquivo.
 */
export class AddImagesByUrlDto {
  @ApiProperty({
    type: [String],
    description: 'URLs públicas das imagens a adicionar.',
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  urls!: string[];
}
