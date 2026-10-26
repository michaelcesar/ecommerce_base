import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/**
 * Envelope padrão de respostas de sucesso da API.
 *
 * @typeParam T - Tipo da carga útil retornada pelo controlador.
 */
export interface ApiResponse<T> {
  data: T;
  timestamp: string;
}

/**
 * Interceptor que padroniza o corpo das respostas de sucesso.
 *
 * Encapsula o retorno dos controladores em `{ data, timestamp }`, garantindo um
 * formato previsível no cliente. Respostas já no formato (ex.: paginação) são
 * apenas envelopadas sem alteração da carga.
 */
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  /**
   * Mapeia o valor emitido pelo handler para o envelope {@link ApiResponse}.
   *
   * @param _context - Contexto de execução (não utilizado).
   * @param next - Próximo handler da cadeia.
   * @returns Stream cujo valor é a resposta envelopada.
   */
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((data) => ({
        data,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}
