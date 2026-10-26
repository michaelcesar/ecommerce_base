'use client';

import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  Clock,
  DollarSign,
  Minus,
  ShoppingCart,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import {
  Area,
  AreaChart,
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

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { StatusBadge } from '@/components/molecules/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useDashboardStats } from '@/hooks/useDashboard';
import { formatCurrency } from '@/lib/utils';
import type {
  DailyPoint,
  KpiCard,
  OrdersByStatus,
  RecentOrderDash,
} from '@/types/admin';
import type { OrderStatus } from '@/types/admin';

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_WHATSAPP: 'Aguardando WhatsApp',
  CONFIRMED: 'Confirmado',
  PROCESSING: 'Em produção',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado',
};

const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  PENDING_WHATSAPP: '#f59e0b',
  CONFIRMED: '#3b82f6',
  PROCESSING: '#8b5cf6',
  SHIPPED: '#0ea5e9',
  DELIVERED: '#22c55e',
  CANCELLED: '#ef4444',
};

const PIE_COLORS = [
  '#f59e0b',
  '#3b82f6',
  '#8b5cf6',
  '#0ea5e9',
  '#22c55e',
  '#ef4444',
];

function ChangePill({ value }: { value: number | null }) {
  if (value === null) return null;
  if (value === 0)
    return (
      <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
        <Minus className="size-3" /> 0%
      </span>
    );
  const up = value > 0;
  return (
    <span
      className={`flex items-center gap-0.5 text-xs font-medium ${up ? 'text-green-600' : 'text-red-500'}`}
    >
      {up ? (
        <ArrowUpRight className="size-3" />
      ) : (
        <ArrowDownRight className="size-3" />
      )}
      {Math.abs(value)}%
    </span>
  );
}

interface MetricCardProps {
  title: string;
  kpi: KpiCard;
  format?: (v: number) => string;
  icon: React.ElementType;
  sub?: string;
}

function MetricCard({ title, kpi, format, icon: Icon, sub }: MetricCardProps) {
  const display = format ? format(kpi.value) : String(kpi.value);
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tabular-nums">{display}</div>
        <div className="mt-1 flex items-center gap-2">
          <ChangePill value={kpi.changePercent} />
          {sub && <span className="text-xs text-muted-foreground">{sub}</span>}
        </div>
      </CardContent>
    </Card>
  );
}

function RevenueChart({ data }: { data: DailyPoint[] }) {
  const shortLabel = (date: string) => {
    const [, , day] = date.split('-');
    return String(Number(day));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Receita — últimos 30 dias</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart
            data={data}
            margin={{ top: 4, right: 4, left: -16, bottom: 0 }}
          >
            <defs>
              <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-chart-1)"
                  stopOpacity={0.4}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-chart-1)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              tickFormatter={shortLabel}
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              interval={4}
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
              labelFormatter={(label) => `Dia ${label}`}
              contentStyle={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 8,
                fontSize: 12,
              }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="var(--color-chart-1)"
              strokeWidth={2}
              fill="url(#revenueGrad)"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

function OrdersChart({ data }: { data: DailyPoint[] }) {
  const shortLabel = (date: string) => {
    const [, , day] = date.split('-');
    return String(Number(day));
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Pedidos — últimos 30 dias</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={data}
            margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
          >
            <XAxis
              dataKey="date"
              tickFormatter={shortLabel}
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              interval={4}
            />
            <YAxis
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip
              formatter={(value) => [Number(value ?? 0), 'Pedidos']}
              labelFormatter={(label) => `Dia ${label}`}
              contentStyle={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 8,
                fontSize: 12,
              }}
            />
            <Bar
              dataKey="orders"
              fill="var(--color-chart-2)"
              radius={[3, 3, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

function OrdersByStatusChart({ data }: { data: OrdersByStatus[] }) {
  if (!data.length) return null;
  const chartData = data.map((d) => ({
    name: ORDER_STATUS_LABELS[d.status] ?? d.status,
    value: d.count,
    color: ORDER_STATUS_COLORS[d.status] ?? '#94a3b8',
  }));
  const total = chartData.reduce((s, d) => s + d.value, 0);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Pedidos por status</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center gap-4">
        <ResponsiveContainer width={140} height={140}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={65}
              dataKey="value"
              strokeWidth={0}
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={index}
                  fill={PIE_COLORS[index % PIE_COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => [Number(value ?? 0), 'pedidos']}
              contentStyle={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 8,
                fontSize: 12,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex-1 space-y-1.5 text-sm">
          {chartData.map((d, i) => (
            <div key={i} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: d.color }}
                />
                <span className="text-muted-foreground">{d.name}</span>
              </div>
              <span className="font-medium tabular-nums">
                {total ? Math.round((d.value / total) * 100) : 0}%
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function RecentOrdersTable({ orders }: { orders: RecentOrderDash[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Pedidos recentes</CardTitle>
        <Link
          href="/admin/pedidos"
          className="text-xs text-muted-foreground underline-offset-4 hover:underline"
        >
          Ver todos
        </Link>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {order.id.slice(0, 8)}…
                </TableCell>
                <TableCell>
                  <div className="font-medium">
                    {order.customerName ?? 'Convidado'}
                  </div>
                  {order.customerEmail && (
                    <div className="text-xs text-muted-foreground">
                      {order.customerEmail}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className="text-xs"
                    style={{ color: ORDER_STATUS_COLORS[order.status] }}
                  >
                    {ORDER_STATUS_LABELS[order.status]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCurrency(order.total)}
                </TableCell>
              </TableRow>
            ))}
            {!orders.length && (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center text-muted-foreground"
                >
                  Nenhum pedido ainda.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function RecentProductsTable({
  products,
}: {
  products: DashboardStats['recentProducts'];
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Produtos recentes</CardTitle>
        <Link
          href="/admin/produtos"
          className="text-xs text-muted-foreground underline-offset-4 hover:underline"
        >
          Ver todos
        </Link>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead>Preço</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <Link
                    href={`/admin/produtos/${p.id}`}
                    className="font-medium hover:underline"
                  >
                    {p.name}
                  </Link>
                </TableCell>
                <TableCell className="tabular-nums">
                  {formatCurrency(Number(p.price))}
                </TableCell>
                <TableCell>
                  <StatusBadge status={p.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

type DashboardStats = import('@/types/admin').DashboardStats;

/**
 * Skeleton de um cartão de métrica (KPI), fiel ao {@link MetricCard}.
 */
function MetricCardSkeleton() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="size-4 rounded" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-8 w-28" />
        <Skeleton className="mt-2 h-3 w-20" />
      </CardContent>
    </Card>
  );
}

/**
 * Skeleton de um cartão de gráfico (área/barras), fiel à altura de 220px.
 */
function ChartCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-48" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-[220px] w-full rounded-lg" />
      </CardContent>
    </Card>
  );
}

/**
 * Skeleton fiel do dashboard.
 *
 * Reproduz a página em estado de carga: duas faixas de KPIs (4 colunas cada
 * com a estrutura real do cartão), os dois gráficos de série temporal, o gráfico
 * de pizza por status, o cartão de catálogo (3 blocos) e as duas tabelas
 * recentes — preservando grids, alturas e divisores para evitar saltos.
 */
function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Dashboard"
        description="Visão geral da loja em tempo real."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <MetricCardSkeleton key={i} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <MetricCardSkeleton key={i} />
        ))}
      </div>

      <Separator />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCardSkeleton />
        <ChartCardSkeleton />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-40" />
          </CardHeader>
          <CardContent className="flex items-center gap-4">
            <Skeleton className="size-[140px] shrink-0 rounded-full" />
            <div className="flex-1 space-y-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-3.5 w-8" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <Skeleton className="h-5 w-28" />
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-border p-4 text-center"
                >
                  <Skeleton className="mx-auto mb-2 size-5 rounded" />
                  <Skeleton className="mx-auto h-8 w-12" />
                  <Skeleton className="mx-auto mt-2 h-3 w-20" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {[4, 3].map((cols, cardIndex) => (
          <Card key={cardIndex}>
            <CardHeader className="flex flex-row items-center justify-between">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-3.5 w-16" />
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    {Array.from({ length: cols }).map((_, i) => (
                      <TableHead key={i}>
                        <Skeleton className="h-3 w-16" />
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.from({ length: 5 }).map((_, rowIndex) => (
                    <TableRow key={rowIndex}>
                      {Array.from({ length: cols }).map((_, i) => (
                        <TableCell key={i}>
                          <Skeleton className="h-4 w-20" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

/**
 * Dashboard de e-commerce — KPIs de receita, pedidos, clientes e catálogo,
 * gráficos de série temporal e distribuição por status, tabelas recentes.
 */
export default function DashboardPage() {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading || !stats) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Dashboard"
        description="Visão geral da loja em tempo real."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Receita total"
          kpi={stats.revenue.total}
          format={formatCurrency}
          icon={DollarSign}
          sub="histórico"
        />
        <MetricCard
          title="Receita este mês"
          kpi={stats.revenue.thisMonth}
          format={formatCurrency}
          icon={DollarSign}
          sub="vs. mês anterior"
        />
        <MetricCard
          title="Ticket médio"
          kpi={{ value: stats.revenue.averageOrderValue, changePercent: null }}
          format={formatCurrency}
          icon={ShoppingCart}
          sub="por pedido confirmado"
        />
        <MetricCard
          title="Clientes"
          kpi={stats.customers.total}
          icon={Users}
          sub={`+${stats.customers.thisMonth.value} este mês`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Pedidos este mês"
          kpi={stats.orders.thisMonth}
          icon={ShoppingCart}
          sub="vs. mês anterior"
        />
        <MetricCard
          title="Total de pedidos"
          kpi={stats.orders.total}
          icon={ShoppingCart}
          sub="histórico"
        />
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Aguardando WhatsApp
            </CardTitle>
            <Clock className="size-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">
              {stats.orders.pending}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              pedidos sem resposta
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Estoque baixo
            </CardTitle>
            <AlertCircle className="size-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">
              {stats.catalog.lowStockCount}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              de {stats.catalog.activeProducts} variações ativas
            </p>
          </CardContent>
        </Card>
      </div>

      <Separator />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <RevenueChart data={stats.charts.daily} />
        <OrdersChart data={stats.charts.daily} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <OrdersByStatusChart data={stats.charts.ordersByStatus} />
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="text-base">Catálogo</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-4">
              {[
                {
                  label: 'Total de produtos',
                  value: stats.catalog.products,
                  icon: Boxes,
                },
                {
                  label: 'Produtos ativos',
                  value: stats.catalog.activeProducts,
                  icon: Boxes,
                },
                {
                  label: 'Estoque baixo',
                  value: stats.catalog.lowStockCount,
                  icon: AlertCircle,
                },
              ].map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-lg border border-border p-4 text-center"
                >
                  <Icon className="mx-auto mb-2 size-5 text-muted-foreground" />
                  <div className="text-2xl font-bold tabular-nums">{value}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {label}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <RecentOrdersTable orders={stats.recentOrders} />
        <RecentProductsTable products={stats.recentProducts} />
      </div>
    </div>
  );
}
