import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { WishlistService } from './wishlist.service';

@ApiTags('wishlist')
@ApiBearerAuth()
@Roles(UserRole.CUSTOMER)
@Controller('me/wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  @ApiOperation({ summary: 'Lista produtos favoritados pelo cliente.' })
  findMine(@CurrentUser('id') customerId: string) {
    return this.wishlistService.findMine(customerId);
  }

  @Post(':productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Adiciona um produto à wishlist.' })
  add(
    @CurrentUser('id') customerId: string,
    @Param('productId') productId: string,
  ) {
    return this.wishlistService.add(customerId, productId);
  }

  @Delete(':productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um produto da wishlist.' })
  remove(
    @CurrentUser('id') customerId: string,
    @Param('productId') productId: string,
  ) {
    return this.wishlistService.remove(customerId, productId);
  }
}
