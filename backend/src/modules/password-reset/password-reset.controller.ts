import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { Public } from '../../common/decorators/public.decorator';
import { ConfirmResetDto } from './dto/confirm-reset.dto';
import { RequestResetDto } from './dto/request-reset.dto';
import { PasswordResetService } from './password-reset.service';

@ApiTags('password-reset')
@Controller('password-reset')
export class PasswordResetController {
  constructor(private readonly passwordResetService: PasswordResetService) {}

  @Public()
  @Post('request')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Solicita link de reset de senha.' })
  async request(@Body() dto: RequestResetDto): Promise<void> {
    await this.passwordResetService.request(dto.email);
  }

  @Public()
  @Post('confirm')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Conclui o reset trocando a senha.' })
  async confirm(@Body() dto: ConfirmResetDto): Promise<void> {
    await this.passwordResetService.confirm(dto.token, dto.password);
  }
}
