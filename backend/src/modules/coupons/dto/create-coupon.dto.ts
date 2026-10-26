import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CouponStatus, CouponType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

/**
 * Payload de criação de cupom.
 *
 * `value` é interpretado conforme o `type`: percentual (0–100) para
 * `PERCENT`, ou valor em reais para `FIXED`. Validações finas de coerência
 * acontecem no service (`CouponsService.assertValid`).
 */
export class CreateCouponDto {
  @ApiProperty({ example: 'BEMVINDO10' })
  @IsString()
  code!: string;

  @ApiPropertyOptional({ example: '10% na primeira compra' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ enum: CouponType })
  @IsEnum(CouponType)
  type!: CouponType;

  @ApiProperty({ example: 10, description: '% (PERCENT) ou R$ (FIXED).' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  value!: number;

  @ApiPropertyOptional({ description: 'Subtotal mínimo (R$) para aceitar.' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @IsOptional()
  minOrderTotal?: number;

  @ApiPropertyOptional({ description: 'Limite de usos; nulo = ilimitado.' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  maxUses?: number;

  @ApiPropertyOptional()
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  expiresAt?: Date;

  @ApiPropertyOptional({ enum: CouponStatus, default: CouponStatus.ACTIVE })
  @IsEnum(CouponStatus)
  @IsOptional()
  status?: CouponStatus;
}
