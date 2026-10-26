import { PartialType } from '@nestjs/swagger';

import { CreateFabricDto } from './create-fabric.dto';

/**
 * Dados de atualização parcial de um tipo de tecido.
 */
export class UpdateFabricDto extends PartialType(CreateFabricDto) {}
