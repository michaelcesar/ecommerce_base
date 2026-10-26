import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateCustomerNoteDto } from './dto/create-customer-note.dto';
import { CustomerTagsDto } from './dto/customer-tags.dto';
import { CustomersService } from './customers.service';

@ApiTags('customers')
@ApiBearerAuth()
@Roles(UserRole.ADMIN, UserRole.EDITOR)
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  @ApiOperation({ summary: 'Lista clientes com LTV e ticket médio.' })
  findAll(@Query() query: PaginationQueryDto) {
    return this.customersService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalha um cliente com pedidos e notas.' })
  findOne(@Param('id') id: string) {
    return this.customersService.findOne(id);
  }

  @Patch(':id/tags')
  @ApiOperation({ summary: 'Substitui as tags do cliente.' })
  setTags(@Param('id') id: string, @Body() dto: CustomerTagsDto) {
    return this.customersService.setTags(id, dto.tags);
  }

  @Post(':id/notes')
  @ApiOperation({ summary: 'Adiciona uma nota interna ao cliente.' })
  addNote(
    @Param('id') id: string,
    @Body() dto: CreateCustomerNoteDto,
    @CurrentUser('id') authorId: string,
  ) {
    return this.customersService.addNote(id, authorId, dto.body);
  }

  @Delete('notes/:noteId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove uma nota interna.' })
  removeNote(@Param('noteId') noteId: string) {
    return this.customersService.removeNote(noteId);
  }
}
