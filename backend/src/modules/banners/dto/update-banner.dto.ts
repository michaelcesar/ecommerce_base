import { PartialType } from '@nestjs/swagger';

import { CreateBannerDto } from './create-banner.dto';

/**
 * Dados de atualização parcial de um banner.
 */
export class UpdateBannerDto extends PartialType(CreateBannerDto) {}
