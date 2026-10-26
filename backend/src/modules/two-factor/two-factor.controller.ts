import { Body, Controller, Delete, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { TokenDto } from './dto/token.dto';
import { TwoFactorService } from './two-factor.service';

@ApiTags('2fa')
@ApiBearerAuth()
@Roles(UserRole.ADMIN, UserRole.EDITOR)
@Controller('me/2fa')
export class TwoFactorController {
  constructor(private readonly twoFactorService: TwoFactorService) {}

  @Post('setup')
  @ApiOperation({ summary: 'Inicia o setup do 2FA (QR + segredo).' })
  setup(@CurrentUser('id') userId: string) {
    return this.twoFactorService.setup(userId);
  }

  @Post('confirm')
  @ApiOperation({ summary: 'Confirma o setup com um código válido.' })
  confirm(@CurrentUser('id') userId: string, @Body() dto: TokenDto) {
    return this.twoFactorService.confirm(userId, dto.token);
  }

  @Delete()
  @ApiOperation({ summary: 'Desativa o 2FA.' })
  disable(@CurrentUser('id') userId: string, @Body() dto: TokenDto) {
    return this.twoFactorService.disable(userId, dto.token);
  }
}
