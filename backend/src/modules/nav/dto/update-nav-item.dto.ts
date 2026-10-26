import { PartialType } from '@nestjs/swagger';
import { CreateNavItemDto } from './create-nav-item.dto';

/** Payload de atualização de item de menu — todos os campos opcionais. */
export class UpdateNavItemDto extends PartialType(CreateNavItemDto) {}
