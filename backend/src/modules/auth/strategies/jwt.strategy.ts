import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { AppConfigService } from '../../../config/app-config.service';

import type { AuthenticatedUser } from '../types/authenticated-user';
import type { JwtPayload } from '../types/jwt-payload';

/**
 * Estratégia Passport para validação do access token (Bearer).
 *
 * Extrai o JWT do cabeçalho `Authorization`, verifica a assinatura com o
 * segredo de acesso e projeta os claims em um {@link AuthenticatedUser}, que o
 * Passport anexa a `request.user`.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(config: AppConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.jwt.accessSecret,
    });
  }

  /**
   * Transforma o payload já verificado no usuário autenticado.
   *
   * @param payload - Claims decodificados do access token.
   * @returns Usuário a ser anexado à requisição.
   */
  validate(payload: JwtPayload): AuthenticatedUser {
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };
  }
}
