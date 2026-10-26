import { Injectable } from '@nestjs/common';
import { OrderStatus, ProductStatus } from '@prisma/client';

import { PrismaService } from '../../common/prisma/prisma.service';

const LOW_STOCK_THRESHOLD = 5;
const RECENT_ITEMS_LIMIT = 5;
const DAILY_CHART_DAYS = 30;

export interface KpiCard {
  value: number;
  changePercent: number | null;
}

export interface DailyPoint {
  date: string;
  orders: number;
  revenue: number;
}

export interface OrdersByStatus {
  status: OrderStatus;
  count: number;
}

export interface TopProduct {
  id: string;
  name: string;
  slug: string;
  totalQuantity: number;
  totalRevenue: number;
}

export interface RecentOrder {
  id: string;
  customerName: string | null;
  customerEmail: string | null;
  status: OrderStatus;
  total: number;
  itemCount: number;
  createdAt: Date;
}

export interface DashboardStats {
  revenue: {
    total: KpiCard;
    thisMonth: KpiCard;
    averageOrderValue: number;
  };
  orders: {
    total: KpiCard;
    thisMonth: KpiCard;
    pending: number;
    confirmed: number;
  };
  customers: {
    total: KpiCard;
    thisMonth: KpiCard;
  };
  catalog: {
    products: number;
    activeProducts: number;
    lowStockCount: number;
  };
  charts: {
    daily: DailyPoint[];
    ordersByStatus: OrdersByStatus[];
  };
  recentOrders: RecentOrder[];
  recentProducts: {
    id: string;
    name: string;
    slug: string;
    price: string;
    status: ProductStatus;
    createdAt: Date;
    coverUrl: string | null;
  }[];
}

/** Início do mês corrente (00:00:00 do dia 1). */
function startOfCurrentMonth(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

/** Início do mês anterior. */
function startOfPreviousMonth(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() - 1, 1);
}

/** Variação percentual entre dois valores; retorna null se base for zero. */
function changePercent(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

/**
 * Serviço de estatísticas do dashboard de e-commerce.
 *
 * Consolida, em consultas paralelas, KPIs de receita, pedidos, clientes e
 * catálogo, séries temporais para gráficos e listas de recentes.
 */
@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  /** Retorna as estatísticas consolidadas da loja. */
  async getStats(): Promise<DashboardStats> {
    const thisMonthStart = startOfCurrentMonth();
    const prevMonthStart = startOfPreviousMonth();
    const chartStart = new Date();
    chartStart.setDate(chartStart.getDate() - DAILY_CHART_DAYS + 1);
    chartStart.setHours(0, 0, 0, 0);

    const cancelledStatuses = [OrderStatus.CANCELLED];

    const [
      totalRevenueAgg,
      thisMonthRevenueAgg,
      prevMonthRevenueAgg,
      totalOrders,
      thisMonthOrders,
      prevMonthOrders,
      pendingOrders,
      confirmedOrders,
      totalCustomers,
      thisMonthCustomers,
      prevMonthCustomers,
      totalProducts,
      activeProducts,
      lowStockCount,
      ordersByStatusRaw,
      dailyRaw,
      recentOrdersRaw,
      recentProductsRaw,
    ] = await Promise.all([
      this.prisma.order.aggregate({
        where: { status: { notIn: cancelledStatuses } },
        _sum: { total: true },
        _count: true,
      }),
      this.prisma.order.aggregate({
        where: {
          status: { notIn: cancelledStatuses },
          createdAt: { gte: thisMonthStart },
        },
        _sum: { total: true },
        _count: true,
      }),
      this.prisma.order.aggregate({
        where: {
          status: { notIn: cancelledStatuses },
          createdAt: { gte: prevMonthStart, lt: thisMonthStart },
        },
        _sum: { total: true },
        _count: true,
      }),
      this.prisma.order.count(),
      this.prisma.order.count({
        where: { createdAt: { gte: thisMonthStart } },
      }),
      this.prisma.order.count({
        where: { createdAt: { gte: prevMonthStart, lt: thisMonthStart } },
      }),
      this.prisma.order.count({
        where: { status: OrderStatus.PENDING_WHATSAPP },
      }),
      this.prisma.order.count({ where: { status: OrderStatus.CONFIRMED } }),
      this.prisma.user.count({ where: { role: 'CUSTOMER' } }),
      this.prisma.user.count({
        where: { role: 'CUSTOMER', createdAt: { gte: thisMonthStart } },
      }),
      this.prisma.user.count({
        where: {
          role: 'CUSTOMER',
          createdAt: { gte: prevMonthStart, lt: thisMonthStart },
        },
      }),
      this.prisma.product.count(),
      this.prisma.product.count({ where: { status: ProductStatus.ACTIVE } }),
      this.prisma.productVariant.count({
        where: {
          quantity: { lte: LOW_STOCK_THRESHOLD },
        },
      }),
      this.prisma.order.groupBy({
        by: ['status'],
        _count: { _all: true },
      }),
      this.prisma.$queryRaw<{ day: Date; orders: bigint; revenue: number }[]>`
        SELECT
          DATE_TRUNC('day', created_at) AS day,
          COUNT(*)::bigint              AS orders,
          COALESCE(SUM(CASE WHEN status != 'CANCELLED' THEN total ELSE 0 END), 0) AS revenue
        FROM orders
        WHERE created_at >= ${chartStart}
        GROUP BY 1
        ORDER BY 1
      `,
      this.prisma.order.findMany({
        take: RECENT_ITEMS_LIMIT,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { name: true, email: true } },
          _count: { select: { items: true } },
        },
      }),
      this.prisma.product.findMany({
        take: RECENT_ITEMS_LIMIT,
        orderBy: { createdAt: 'desc' },
        include: { images: { where: { isPrimary: true }, take: 1 } },
      }),
    ]);

    const totalRev = Number(totalRevenueAgg._sum.total ?? 0);
    const thisMonthRev = Number(thisMonthRevenueAgg._sum.total ?? 0);
    const prevMonthRev = Number(prevMonthRevenueAgg._sum.total ?? 0);
    const aov =
      totalRevenueAgg._count > 0 ? totalRev / totalRevenueAgg._count : 0;

    /** Preenche dias sem pedidos para o gráfico de série temporal. */
    const dailyMap = new Map<string, { orders: number; revenue: number }>();
    (dailyRaw as { day: Date; orders: bigint; revenue: number }[]).forEach(
      (row) => {
        dailyMap.set(row.day.toISOString().slice(0, 10), {
          orders: Number(row.orders),
          revenue: Number(row.revenue),
        });
      },
    );

    const daily: DailyPoint[] = [];
    for (let i = 0; i < DAILY_CHART_DAYS; i++) {
      const d = new Date(chartStart);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      daily.push({
        date: key,
        ...(dailyMap.get(key) ?? { orders: 0, revenue: 0 }),
      });
    }

    return {
      revenue: {
        total: { value: totalRev, changePercent: null },
        thisMonth: {
          value: thisMonthRev,
          changePercent: changePercent(thisMonthRev, prevMonthRev),
        },
        averageOrderValue: Math.round(aov * 100) / 100,
      },
      orders: {
        total: {
          value: totalOrders,
          changePercent: changePercent(thisMonthOrders, prevMonthOrders),
        },
        thisMonth: {
          value: thisMonthOrders,
          changePercent: changePercent(thisMonthOrders, prevMonthOrders),
        },
        pending: pendingOrders,
        confirmed: confirmedOrders,
      },
      customers: {
        total: { value: totalCustomers, changePercent: null },
        thisMonth: {
          value: thisMonthCustomers,
          changePercent: changePercent(thisMonthCustomers, prevMonthCustomers),
        },
      },
      catalog: { products: totalProducts, activeProducts, lowStockCount },
      charts: {
        daily,
        ordersByStatus: ordersByStatusRaw.map((row) => ({
          status: row.status,
          count: row._count._all,
        })),
      },
      recentOrders: recentOrdersRaw.map((o) => ({
        id: o.id,
        customerName: o.customer?.name ?? null,
        customerEmail: o.customer?.email ?? null,
        status: o.status,
        total: Number(o.total),
        itemCount: o._count.items,
        createdAt: o.createdAt,
      })),
      recentProducts: recentProductsRaw.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price.toString(),
        status: p.status,
        createdAt: p.createdAt,
        coverUrl: p.images[0]?.url ?? null,
      })),
    };
  }
}
