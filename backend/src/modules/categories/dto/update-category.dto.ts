import { PartialType } from '@nestjs/swagger';

import { CreateCategoryDto } from './create-category.dto';

/**
 * Dados de atualização de uma categoria.
 *
 * Herda os campos de {@link CreateCategoryDto} tornando-os opcionais, de modo a
 * suportar atualizações parciais (PATCH).
 */
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}
