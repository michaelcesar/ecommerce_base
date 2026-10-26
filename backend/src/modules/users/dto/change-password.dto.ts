import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

/**
 * Troca da própria senha — exige a senha atual como prova de posse.
 */
export class ChangePasswordDto {
  @ApiProperty()
  @IsString()
  current!: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8)
  password!: string;
}
