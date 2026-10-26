import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

import { AuthService } from './auth.service';
import { AuthResponse } from './dto/auth-response';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { RegisterDto } from './dto/register.dto';

/**
 * Endpoints de autenticação e gestão de sessão.
 *
 * Registro, login e refresh são públicos; o logout exige sessão válida e atua
 * sobre o usuário corrente.
 */
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Cria uma conta de cliente e retorna a sessão inicial.
   *
   * @param dto - Dados de registro.
   */
  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Registra um novo cliente.' })
  register(@Body() dto: RegisterDto): Promise<AuthResponse> {
    return this.authService.register(dto);
  }

  /**
   * Autentica por e-mail e senha.
   *
   * @param dto - Credenciais.
   */
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({
    short: { limit: 5, ttl: 60_000 },
    medium: { limit: 10, ttl: 600_000 },
  })
  @ApiOperation({ summary: 'Autentica um usuário e emite tokens.' })
  login(@Body() dto: LoginDto): Promise<AuthResponse> {
    return this.authService.login(dto);
  }

  /**
   * Renova a sessão com rotação de refresh token.
   *
   * @param dto - Refresh token vigente.
   */
  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Throttle({
    short: { limit: 10, ttl: 60_000 },
    medium: { limit: 20, ttl: 600_000 },
  })
  @ApiOperation({ summary: 'Renova a sessão a partir do refresh token.' })
  refresh(@Body() dto: RefreshTokenDto): Promise<AuthResponse> {
    return this.authService.refresh(dto.refreshToken);
  }

  /**
   * Encerra a sessão do usuário autenticado.
   *
   * @param userId - Identificador extraído do token de acesso.
   */
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Revoga as sessões ativas do usuário corrente.' })
  logout(@CurrentUser('id') userId: string): Promise<void> {
    return this.authService.logout(userId);
  }
}
