import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';

/**
 * Módulo de autenticação.
 *
 * Reúne o serviço de sessão, o controlador HTTP e a estratégia Passport JWT.
 * O `JwtModule` é registrado sem segredo padrão de propósito: cada assinatura
 * informa explicitamente o segredo/TTL correto (acesso ou refresh) via
 * {@link AppConfigService}, evitando segredos compartilhados acidentalmente.
 */
@Module({
  imports: [PassportModule, JwtModule.register({})],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
