'use client';

import { Search } from 'lucide-react';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { EmptyState } from '@/components/molecules/EmptyState';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from '@/components/ui/table';
import { useAuditLogs } from '@/hooks/useAuditLogs';

/**
 * Auditoria de ações administrativas.
 *
 * Lista paginada com filtro por entidade (`products`, `orders`, etc.). Cada
 * linha mostra autor, ação, IP e payload truncado.
 */
export default function AuditLogPage() {
  const [page, setPage] = useState(1);
  const [entity, setEntity] = useState('');
  const { data, isLoading } = useAuditLogs(page, entity || undefined);

  const items = data?.items ?? [];
  const meta = data?.meta;

  return (
    <div>
      <AdminPageHeader
        title="Auditoria"
        description="Toda ação de criação, edição e remoção feita pelo time."
      />

      <div className="mb-4 max-w-sm">
        <Input
          placeholder="Filtrar por entidade (ex.: products, orders)…"
          leftIcon={<Search />}
          value={entity}
          onChange={(e) => {
            setEntity(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {isLoading ? (
        <TableSkeleton
          columns={[
            { header: 'Quando', width: 'w-40' },
            { header: 'Autor', width: 'w-32' },
            { header: 'Ação', width: 'w-24' },
            { header: 'Entidade', width: 'w-32' },
            { header: 'IP', width: 'w-32' },
          ]}
          rows={8}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Sem registros"
          description="Quando o time fizer alterações, elas aparecerão aqui."
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Quando</TableHead>
                <TableHead>Autor</TableHead>
                <TableHead>Ação</TableHead>
                <TableHead>Entidade</TableHead>
                <TableHead>IP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs">
                    {new Date(log.createdAt).toLocaleString('pt-BR')}
                  </TableCell>
                  <TableCell className="text-sm">
                    {log.author?.name ?? '—'}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {log.action}
                  </TableCell>
                  <TableCell className="text-xs">
                    {log.entity ?? '—'}
                    {log.entityId ? (
                      <span className="ml-1 text-muted-foreground">
                        ({log.entityId.slice(0, 8)})
                      </span>
                    ) : null}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {log.ip ?? '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {meta && meta.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            Página {meta.page} de {meta.totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={!meta.hasPreviousPage}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Anterior
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!meta.hasNextPage}
              onClick={() => setPage((p) => p + 1)}
            >
              Próxima
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
