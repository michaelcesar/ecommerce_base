import { PartialType } from '@nestjs/swagger';

import { CreateCollectionDto } from './create-collection.dto';

/**
 * Dados de atualização parcial de uma coleção.
 */
export class UpdateCollectionDto extends PartialType(CreateCollectionDto) {}
