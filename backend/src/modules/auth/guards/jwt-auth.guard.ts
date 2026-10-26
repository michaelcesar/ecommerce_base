import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';

import { IS_PUBLIC_KEY } from '../../../common/decorators/public.decorator';

/**
 * Guard de autenticação aplicado globalmente.
 *
 * Por padrão exige um access token válido. Rotas anotadas com `@Public()` são
 * liberadas, permitindo expor a vitrine e os endpoints de autenticação sem
 * token.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  /**
   * Decide se a requisição prossegue, respeitando o metadado `@Public()`.
   *
   * @param context - Contexto de execução da requisição.
   * @returns `true` para rotas públicas; caso contrário, delega à validação JWT.
   */
  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    return super.canActivate(context);
  }
}
