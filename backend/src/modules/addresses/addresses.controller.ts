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
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AddressesService } from './addresses.service';
import { UpsertAddressDto } from './dto/upsert-address.dto';

@ApiTags('addresses')
@ApiBearerAuth()
@Roles(UserRole.CUSTOMER)
@Controller('me/addresses')
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Get()
  @ApiOperation({ summary: 'Lista os endereços do cliente.' })
  listMine(@CurrentUser('id') customerId: string) {
    return this.addressesService.listMine(customerId);
  }

  @Post()
  @ApiOperation({ summary: 'Cria um endereço.' })
  create(@CurrentUser('id') customerId: string, @Body() dto: UpsertAddressDto) {
    return this.addressesService.create(customerId, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um endereço.' })
  update(
    @CurrentUser('id') customerId: string,
    @Param('id') id: string,
    @Body() dto: UpsertAddressDto,
  ) {
    return this.addressesService.update(customerId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um endereço.' })
  remove(@CurrentUser('id') customerId: string, @Param('id') id: string) {
    return this.addressesService.remove(customerId, id);
  }
}
