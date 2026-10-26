'use client';

import { Download } from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { AdminSectionHeader } from '@/components/molecules/AdminSectionHeader';
import { KpiTile } from '@/components/molecules/KpiTile';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useCustomersReport } from '@/hooks/useReports';
import { downloadCsv, toCsv } from '@/lib/csv';
import { formatCurrency } from '@/lib/utils';

/** Dashboard de clientes (LTV, novos cadastros e recompra). */
export function CustomersReport() {
  const { data, isLoading } = useCustomersReport(6);

  const exportCsv = () => {
    if (!data) return;
    const csv = toCsv(data.topByLifetimeValue, [
      { key: 'name', label: 'Cliente' },
      { key: 'orders', label: 'Pedidos' },
      { key: 'ltv', label: 'LTV (R$)' },
    ]);
    downloadCsv('clientes-top-ltv.csv', csv);
  };

  if (isLoading || !data) {
    return (
      <section className="space-y-4">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-72 w-full" />
      </section>
    );
  }

  return (
    <section>
      <AdminSectionHeader
        title="Clientes"
        description="LTV, novos cadastros e taxa de recompra (clientes com ≥ 2 pedidos)."
        action={
          <Button variant="outline" onClick={exportCsv}>
            <Download className="size-4" aria-hidden="true" />
            CSV
          </Button>
        }
      />

      <div className="mb-8 grid grid-cols-1 gap-3 md:grid-cols-3">
        <KpiTile
          label="Total de clientes"
          value={String(data.totals.customers)}
        />
        <KpiTile label="Recorrentes" value={String(data.totals.repeatBuyers)} />
        <KpiTile
          label="Taxa de recompra"
          value={`${(data.totals.repeatRate * 100).toFixed(0)}%`}
        />
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">
            Novos clientes nos últimos {data.windowMonths} meses
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.signupsByMonth}>
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip />
              <Bar dataKey="count" fill="#22c55e" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top clientes por LTV</CardTitle>
        </CardHeader>
        <CardContent>
          {data.topByLifetimeValue.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Ainda sem pedidos concluídos para ranquear.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead className="text-right">Pedidos</TableHead>
                  <TableHead className="text-right">LTV</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.topByLifetimeValue.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.name}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {r.orders}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCurrency(r.ltv)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
