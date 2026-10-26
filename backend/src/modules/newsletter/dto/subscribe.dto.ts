import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString } from 'class-validator';

/**
 * Inscrição em newsletter. `source` é livre — usado para saber qual canal
 * trouxe o lead (`footer`, `popup`, `checkout`…) sem precisar tabela nova.
 */
export class SubscribeNewsletterDto {
  @ApiProperty()
  @IsEmail()
  email!: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ example: 'footer' })
  @IsString()
  @IsOptional()
  source?: string;
}
