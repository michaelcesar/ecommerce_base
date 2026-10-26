import { PartialType } from '@nestjs/swagger';

import { CreateProductDto } from './create-product.dto';

/**
 * Dados de atualização parcial de um produto.
 *
 * Quando `sizes`, `composition` ou `collectionIds` são informados, o serviço os
 * trata como substituição integral do conjunto correspondente.
 */
export class UpdateProductDto extends PartialType(CreateProductDto) {}
