import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

/**
 * Parâmetros de paginação e busca reutilizáveis em listagens.
 *
 * Aplica limites sensatos (`take` máximo de 100) para proteger o banco de
 * consultas excessivas e normaliza os tipos vindos da query string.
 */
export class PaginationQueryDto {
  /** Página solicitada (base 1). */
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page = 1;

  /** Quantidade de itens por página (1–100). */
  @ApiPropertyOptional({ default: 12, minimum: 1, maximum: 100 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit = 12;

  /** Termo de busca textual livre (opcional). */
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  search?: string;

  /** Deslocamento calculado a partir de `page` e `limit`. */
  get skip(): number {
    return (this.page - 1) * this.limit;
  }
}
