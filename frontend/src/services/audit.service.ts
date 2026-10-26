import { apiClient, unwrap } from '@/lib/api-client';
import type { Paginated } from '@/types/api';
import type { AuditLog } from '@/types/admin';

export const auditAdminApi = {
  list: (params: { page?: number; limit?: number; entity?: string }) =>
    unwrap<Paginated<AuditLog>>(apiClient.get('/audit-logs', { params })),
};
