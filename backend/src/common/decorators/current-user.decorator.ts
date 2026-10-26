import { createParamDecorator, ExecutionContext } from '@nestjs/common';

import type { AuthenticatedUser } from '../../modules/auth/types/authenticated-user';

/**
 * Injeta o usuário autenticado (anexado pelo `JwtStrategy`) no parâmetro do
 * handler, ou um de seus campos quando uma chave é informada.
 *
 * @param data - Campo específico de {@link AuthenticatedUser} a extrair.
 * @param ctx - Contexto de execução da requisição.
 * @returns O usuário completo ou o campo solicitado.
 * @example
 * ```ts
 * findMe(@CurrentUser() user: AuthenticatedUser) { ... }
 * findMyId(@CurrentUser('id') id: string) { ... }
 * ```
 */
export const CurrentUser = createParamDecorator(
  (data: keyof AuthenticatedUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as AuthenticatedUser;
    return data ? user?.[data] : user;
  },
);
