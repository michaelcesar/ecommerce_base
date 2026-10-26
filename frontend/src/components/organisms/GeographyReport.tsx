'use client';

import { Download } from 'lucide-react';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { AdminSectionHeader } from '@/components/molecules/AdminSectionHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useGeographyReport } from '@/hooks/useReports';
import { downloadCsv, toCsv } from '@/lib/csv';
import { formatCurrency } from '@/lib/utils';

/** Dashboard geográfico — vendas e receita por UF. */
export function GeographyReport() {
  const [days, setDays] = useState(90);
  const { data, isLoading } = useGeographyReport(days);

  const exportCsv = () => {
    if (!data) return;
    const csv = toCsv(data.byState, [
      { key: 'state', label: 'UF' },
      { key: 'orders', label: 'Pedidos' },
      { key: 'revenue', label: 'Receita (R$)' },
    ]);
    downloadCsv(`vendas-por-uf-${days}d.csv`, csv);
  };

  return (
    <section>
      <AdminSectionHeader
        title="Vendas por UF"
        description="Distribuição geográfica dos pedidos confirmados, derivada do CEP de envio."
        action={
          <div className="flex gap-2">
            <Select
              value={String(days)}
              onValueChange={(v) => setDays(Number(v))}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 dias</SelectItem>
                <SelectItem value="30">30 dias</SelectItem>
                <SelectItem value="90">90 dias</SelectItem>
                <SelectItem value="180">180 dias</SelectItem>
                <SelectItem value="365">365 dias</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={exportCsv} disabled={!data}>
              <Download className="size-4" aria-hidden="true" />
              CSV
            </Button>
          </div>
        }
      />

      {isLoading || !data ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Receita por UF</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.byState}>
                  <XAxis
                    dataKey="state"
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => `R$${Math.round(v)}`}
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [
                      formatCurrency(Number(value ?? 0)),
                      'Receita',
                    ]}
                  />
                  <Bar dataKey="revenue" fill="#0ea5e9" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Detalhamento</CardTitle>
            </CardHeader>
            <CardContent>
              {data.byState.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Sem pedidos com CEP na janela.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>UF</TableHead>
                      <TableHead className="text-right">Pedidos</TableHead>
                      <TableHead className="text-right">Receita</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.byState.map((row) => (
                      <TableRow key={row.state}>
                        <TableCell className="font-medium">
                          {row.state}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {row.orders}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCurrency(row.revenue)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </section>
  );
}
