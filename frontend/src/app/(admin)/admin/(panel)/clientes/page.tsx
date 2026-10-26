'use client';

import { Search, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { EmptyState } from '@/components/molecules/EmptyState';
import {
  TABLE_PAGE_SIZE,
  TableFillerRows,
  TablePagination,
} from '@/components/molecules/TablePagination';
import { Badge } from '@/components/ui/badge';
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
import { useAdminCustomers } from '@/hooks/useAdminCustomers';
import { formatCurrency } from '@/lib/utils';

/** Lista de clientes com KPIs por cliente (LTV, ticket médio, último pedido). */
export default function CustomersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAdminCustomers({
    limit: TABLE_PAGE_SIZE,
    page,
    search,
  });
  const customers = data?.items ?? [];
  const meta = data?.meta;

  return (
    <div>
      <AdminPageHeader
        title="Clientes"
        description="Gestão de clientes da vitrine, com lifetime value e ticket médio."
      />

      <div className="mb-6 max-w-sm">
        <Input
          placeholder="Buscar por nome ou e-mail…"
          leftIcon={<Search />}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          aria-label="Buscar clientes"
        />
      </div>

      {isLoading ? (
        <TableSkeleton
          columns={[
            { header: '', cell: 'media' },
            { header: 'Nome', cell: 'text' },
            { header: 'LTV', cell: 'price' },
            { header: 'Ticket', cell: 'price' },
            { header: 'Pedidos', cell: 'text' },
            { header: 'Último pedido', cell: 'text' },
          ]}
          rows={8}
        />
      ) : customers.length === 0 && page === 1 && !search ? (
        <EmptyState
          title="Nenhum cliente encontrado"
          description="Os clientes aparecem aqui assim que se cadastram na vitrine."
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Pedidos</TableHead>
                <TableHead>LTV</TableHead>
                <TableHead>Ticket médio</TableHead>
                <TableHead>Último pedido</TableHead>
                <TableHead>Tags</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <Link
                      href={`/admin/clientes/${c.id}`}
                      className="font-medium hover:underline"
                    >
                      {c.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">{c.email}</p>
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {c.ordersCount}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {formatCurrency(c.lifetimeValue)}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {formatCurrency(c.averageTicket)}
                  </TableCell>
                  <TableCell className="text-xs">
                    {c.lastOrderAt
                      ? new Date(c.lastOrderAt).toLocaleDateString('pt-BR')
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {c.tags.length === 0 && (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                      {c.tags.map((t) => (
                        <Badge key={t} variant="secondary" className="text-xs">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              <TableFillerRows current={customers.length} columns={6} />
            </TableBody>
          </Table>
        </Card>
      )}

      {!isLoading && (customers.length > 0 || page > 1 || Boolean(search)) ? (
        <TablePagination
          page={meta?.page ?? page}
          totalPages={meta?.totalPages ?? 1}
          total={meta?.total}
          onPageChange={setPage}
        />
      ) : null}
    </div>
  );
}
