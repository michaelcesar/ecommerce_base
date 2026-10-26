'use client';

import { Download } from 'lucide-react';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { AdminSectionHeader } from '@/components/molecules/AdminSectionHeader';
import { KpiTile } from '@/components/molecules/KpiTile';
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
import { useSalesReport } from '@/hooks/useReports';
import { downloadCsv, toCsv } from '@/lib/csv';
import { formatCurrency } from '@/lib/utils';

const COLORS = ['#0ea5e9', '#22c55e', '#a855f7', '#f59e0b', '#ef4444'];

/** Dashboard de vendas (KPIs, receita e produtos campeões). */
export function SalesReport() {
  const [days, setDays] = useState(30);
  const { data, isLoading } = useSalesReport(days);

  const exportCsv = () => {
    if (!data) return;
    const csv = toCsv(data.topByRevenue, [
      { key: 'name', label: 'Produto' },
      { key: 'units', label: 'Unidades' },
      { key: 'revenue', label: 'Receita (R$)' },
    ]);
    downloadCsv(`vendas-top-${days}d.csv`, csv);
  };

  return (
    <section>
      <AdminSectionHeader
        title="Vendas"
        description="KPIs e produtos campeões na janela selecionada."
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
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <Skeleton className="h-72 w-full" />
        </div>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <KpiTile
              label="Receita"
              value={formatCurrency(data.kpis.revenue)}
            />
            <KpiTile label="Pedidos" value={String(data.kpis.ordersTotal)} />
            <KpiTile
              label="Ticket médio"
              value={formatCurrency(data.kpis.averageTicket)}
            />
            <KpiTile
              label="Conversão WhatsApp"
              value={`${(data.kpis.whatsappConversion * 100).toFixed(0)}%`}
            />
          </div>

          <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Receita por categoria
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={data.revenueByCategory}>
                    <XAxis
                      dataKey="categoryName"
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
                      formatter={(v) => [
                        formatCurrency(Number(v ?? 0)),
                        'Receita',
                      ]}
                    />
                    <Bar
                      dataKey="revenue"
                      fill="#0ea5e9"
                      radius={[3, 3, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Pedidos por status</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={Object.entries(data.countsByStatus).map(
                        ([status, value]) => ({ name: status, value }),
                      )}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={90}
                    >
                      {Object.keys(data.countsByStatus).map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top por receita</CardTitle>
            </CardHeader>
            <CardContent>
              {data.topByRevenue.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Sem vendas na janela.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produto</TableHead>
                      <TableHead className="text-right">Unidades</TableHead>
                      <TableHead className="text-right">Receita</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.topByRevenue.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell>{r.name}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {r.units}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCurrency(r.revenue)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </section>
  );
}
