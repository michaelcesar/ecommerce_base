import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

/**
 * Interceptor de logging de requisições HTTP.
 *
 * Registra método, rota e tempo de resposta de cada requisição bem-sucedida,
 * provendo observabilidade básica sem poluir os controladores. Falhas são
 * tratadas pelo {@link AllExceptionsFilter}.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  /**
   * Cronometra o handler e emite uma linha de log ao completar.
   *
   * @param context - Contexto de execução da requisição.
   * @param next - Próximo handler da cadeia.
   * @returns Stream da resposta, instrumentado com `tap`.
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const { method, url } = request;
    const startedAt = Date.now();

    return next.handle().pipe(
      tap(() => {
        const elapsed = Date.now() - startedAt;
        this.logger.log(`${method} ${url} — ${elapsed}ms`);
      }),
    );
  }
}
