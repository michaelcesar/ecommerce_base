import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';

/** Payload de criação/atualização de endereço do cliente. */
export class UpsertAddressDto {
  @ApiPropertyOptional({ example: 'Casa' })
  @IsString()
  @IsOptional()
  label?: string;

  @ApiProperty()
  @IsString()
  recipient!: string;

  @ApiProperty({ example: '01310-100' })
  @IsString()
  @Matches(/^\d{5}-?\d{3}$/, { message: 'CEP inválido.' })
  zip!: string;

  @ApiProperty()
  @IsString()
  street!: string;

  @ApiProperty()
  @IsString()
  number!: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  complement?: string;

  @ApiProperty()
  @IsString()
  neighborhood!: string;

  @ApiProperty()
  @IsString()
  city!: string;

  @ApiProperty({ example: 'SP' })
  @IsString()
  @Length(2, 2)
  state!: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}
