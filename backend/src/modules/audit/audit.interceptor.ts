import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { Observable, tap } from 'rxjs';

import type { AuthenticatedUser } from '../auth/types/authenticated-user';
import { AuditService } from './audit.service';

/** Métodos HTTP que disparam auditoria. */
const AUDITABLE_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

/** Chaves removidas do payload antes de salvar (não vazar segredos). */
const REDACTED_KEYS = new Set([
  'password',
  'passwordHash',
  'token',
  'tokenHash',
  'refreshToken',
]);

/** Limite máximo do payload serializado (KB) para não inchar o banco. */
const MAX_PAYLOAD_BYTES = 8 * 1024;

/**
 * Intercepta mutações HTTP e registra no audit log.
 *
 * - Captura apenas requisições autenticadas com role admin/editor (clientes
 *   não geram audit log).
 * - Redige chaves sensíveis (`password`, `token`, etc.) antes de salvar.
 * - Trunca payloads grandes para 8KB para não inchar a tabela.
 * - Roda no `tap` (após o handler) — só registra ações bem-sucedidas.
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly auditService: AuditService,
    private readonly reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const user = request.user as AuthenticatedUser | undefined;

    if (
      !AUDITABLE_METHODS.has(request.method) ||
      !user ||
      (user.role !== 'ADMIN' && user.role !== 'EDITOR')
    ) {
      return next.handle();
    }

    return next.handle().pipe(
      tap((response) => {
        const entity = entityFromPath(request.path);
        const entityId =
          (request.params as Record<string, string>)?.id ??
          extractIdFromResponse(response);

        void this.auditService.record({
          authorId: user.id,
          action: `${request.method} ${request.path}`,
          entity,
          entityId,
          data: redactPayload(request.body, MAX_PAYLOAD_BYTES),
          ip: request.ip,
          userAgent: request.headers['user-agent'],
        });
      }),
    );
  }
}

/** Extrai o primeiro segmento do path (`/products/123` → `products`). */
function entityFromPath(path: string): string {
  const segments = path.replace(/^\/+/, '').split('/');
  return segments[0] ?? 'unknown';
}

/** Tenta achar um `id` no payload da resposta para indexar o log. */
function extractIdFromResponse(response: unknown): string | undefined {
  if (response && typeof response === 'object' && 'id' in response) {
    return String((response as { id: unknown }).id);
  }
  return undefined;
}

/** Remove chaves sensíveis recursivamente e respeita um limite de tamanho. */
function redactPayload(payload: unknown, maxBytes: number): unknown {
  const redacted = redact(payload);
  const serialized = JSON.stringify(redacted ?? {});
  if (serialized.length <= maxBytes) return redacted;
  return { _truncated: true, preview: serialized.slice(0, maxBytes) };
}

function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, v] of Object.entries(value)) {
      out[key] = REDACTED_KEYS.has(key) ? '[REDACTED]' : redact(v);
    }
    return out;
  }
  return value;
}
