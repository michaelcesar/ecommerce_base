import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, IsUUID } from 'class-validator';

/**
 * Payload do "Avise-me quando voltar".
 *
 * Aceita opcionalmente `colorName` (alguns produtos não têm cor).
 */
export class CreateStockAlertDto {
  @ApiProperty()
  @IsEmail()
  email!: string;

  @ApiProperty()
  @IsUUID()
  productId!: string;

  @ApiProperty()
  @IsString()
  sizeLabel!: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  colorName?: string;
}
