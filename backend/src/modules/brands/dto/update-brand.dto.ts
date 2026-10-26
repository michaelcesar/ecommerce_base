import { PartialType } from '@nestjs/swagger';

import { CreateBrandDto } from './create-brand.dto';

/** Dados de atualização parcial de uma marca. */
export class UpdateBrandDto extends PartialType(CreateBrandDto) {}
