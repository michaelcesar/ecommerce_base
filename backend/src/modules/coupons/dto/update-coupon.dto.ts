import { PartialType } from '@nestjs/swagger';

import { CreateCouponDto } from './create-coupon.dto';

/** Atualização parcial de cupom (todos os campos opcionais). */
export class UpdateCouponDto extends PartialType(CreateCouponDto) {}
