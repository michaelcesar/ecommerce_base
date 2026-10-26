import { SetMetadata } from '@nestjs/common';

/**
 * Chave de metadado que marca uma rota como pública.
 */
export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Marca um handler ou controlador como público, dispensando autenticação.
 *
 * O `JwtAuthGuard` (aplicado globalmente) consulta este metadado para liberar a
 * rota. Útil para login, registro e endpoints da vitrine pública.
 *
 * @example
 * ```ts
 * @Public()
 * @Get()
 * findAll() { ... }
 * ```
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
