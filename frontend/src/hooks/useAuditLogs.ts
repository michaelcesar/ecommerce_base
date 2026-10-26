'use client';

import { useQuery } from '@tanstack/react-query';

import { auditAdminApi } from '@/services/audit.service';

const KEYS = {
  list: (page: number, entity?: string) =>
    ['admin-audit', 'list', page, entity] as const,
};

/**
 * Lista o log de auditoria paginado.
 *
 * @param page   - Página solicitada (base 1).
 * @param entity - Filtra pelo tipo de entidade auditada (opcional).
 */
export function useAuditLogs(page = 1, entity?: string) {
  return useQuery({
    queryKey: KEYS.list(page, entity),
    queryFn: () => auditAdminApi.list({ page, limit: 50, entity }),
  });
}
