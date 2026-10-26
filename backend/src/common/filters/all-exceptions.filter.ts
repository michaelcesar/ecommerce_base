import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Request, Response } from 'express';

/**
 * Contrato único de erro devolvido pela API.
 *
 * Padroniza o corpo de qualquer falha, facilitando o consumo pelo frontend e a
 * observabilidade dos logs.
 */
export interface ErrorResponseBody {
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  timestamp: string;
}

/**
 * Filtro global de exceções.
 *
 * Captura toda exceção que escapa dos controladores e a converte no
 * {@link ErrorResponseBody}. Trata três famílias: `HttpException` (erros de
 * domínio/HTTP), erros conhecidos do Prisma (mapeados para status adequados) e
 * erros inesperados (genéricos `500`, com stack registrado no log).
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  /**
   * Ponto de entrada do filtro: resolve status/mensagem e escreve a resposta.
   *
   * @param exception - Erro lançado em qualquer camada da requisição.
   * @param host - Contexto de execução do Nest (acesso a req/res HTTP).
   */
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const { statusCode, error, message } = this.resolve(exception);

    if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `${request.method} ${request.url} → ${statusCode}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const body: ErrorResponseBody = {
      statusCode,
      error,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    };

    response.status(statusCode).json(body);
  }

  /**
   * Mapeia o erro bruto para status HTTP, rótulo e mensagem normalizados.
   *
   * @param exception - Erro a ser classificado.
   * @returns Trio `{ statusCode, error, message }` pronto para serialização.
   */
  private resolve(exception: unknown): {
    statusCode: number;
    error: string;
    message: string | string[];
  } {
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const payload = exception.getResponse();
      const message =
        typeof payload === 'string'
          ? payload
          : ((payload as Record<string, unknown>).message as string | string[]);

      return { statusCode: status, error: exception.name, message };
    }

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      return this.mapPrismaError(exception);
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'InternalServerError',
      message: 'Ocorreu um erro inesperado.',
    };
  }

  /**
   * Traduz os códigos de erro conhecidos do Prisma para respostas HTTP.
   *
   * @param exception - Erro conhecido emitido pelo Prisma Client.
   * @returns Resposta normalizada equivalente.
   */
  private mapPrismaError(exception: Prisma.PrismaClientKnownRequestError): {
    statusCode: number;
    error: string;
    message: string;
  } {
    switch (exception.code) {
      case 'P2002':
        return {
          statusCode: HttpStatus.CONFLICT,
          error: 'Conflict',
          message: 'Já existe um registro com este valor único.',
        };
      case 'P2025':
        return {
          statusCode: HttpStatus.NOT_FOUND,
          error: 'NotFound',
          message: 'Registro não encontrado.',
        };
      default:
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          error: 'BadRequest',
          message: 'Requisição inválida ao acessar o banco de dados.',
        };
    }
  }
}
