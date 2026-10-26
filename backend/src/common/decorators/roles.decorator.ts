import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@prisma/client';

/**
 * Chave de metadado que carrega os papéis exigidos por uma rota.
 */
export const ROLES_KEY = 'roles';

/**
 * Declara os papéis (RBAC) autorizados a acessar um handler ou controlador.
 *
 * Avaliado pelo `RolesGuard`. A ausência do decorator significa que qualquer
 * usuário autenticado pode acessar.
 *
 * @param roles - Papéis permitidos.
 * @example
 * ```ts
 * @Roles(UserRole.ADMIN, UserRole.EDITOR)
 * @Post()
 * create() { ... }
 * ```
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
