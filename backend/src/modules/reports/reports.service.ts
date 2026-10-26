import { Injectable } from '@nestjs/common';
import { OrderStatus, ProductStatus } from '@prisma/client';

import { PrismaService } from '../../common/prisma/prisma.service';

/** Status considerados "venda concluída" para receita/conversão. */
const FULFILLED: OrderStatus[] = [
  OrderStatus.CONFIRMED,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
];

/** Limite default de estoque baixo (peças por variante). */
const LOW_STOCK_THRESHOLD = 3;

/** Janela default de "slow mover" (dias sem venda). */
const SLOW_MOVER_DAYS = 60;

/**
 * Mapeia prefixo de CEP (5 dígitos) → sigla da UF.
 *
 * Resolve pelo primeiro dígito: o sistema de CEPs brasileiro é estruturado
 * por região, e refinamos com faixas conhecidas para os estados grandes
 * (SP, RJ, MG, PR, RS). Suficiente para um heatmap; para mapas finos por
 * cidade, use uma base de CEPs externa.
 */
function cepPrefixToUf(prefix: string): string {
  const cep = Number(prefix.slice(0, 5));
  if (cep >= 1000 && cep <= 19999) return 'SP';
  if (cep >= 20000 && cep <= 28999) return 'RJ';
  if (cep >= 29000 && cep <= 29999) return 'ES';
  if (cep >= 30000 && cep <= 39999) return 'MG';
  if (cep >= 40000 && cep <= 48999) return 'BA';
  if (cep >= 49000 && cep <= 49999) return 'SE';
  if (cep >= 50000 && cep <= 56999) return 'PE';
  if (cep >= 57000 && cep <= 57999) return 'AL';
  if (cep >= 58000 && cep <= 58999) return 'PB';
  if (cep >= 59000 && cep <= 59999) return 'RN';
  if (cep >= 60000 && cep <= 63999) return 'CE';
  if (cep >= 64000 && cep <= 64999) return 'PI';
  if (cep >= 65000 && cep <= 65999) return 'MA';
  if (cep >= 66000 && cep <= 68899) return 'PA';
  if (cep >= 68900 && cep <= 68999) return 'AP';
  if (cep >= 69000 && cep <= 69299) return 'AM';
  if (cep >= 69300 && cep <= 69399) return 'RR';
  if (cep >= 69400 && cep <= 69899) return 'AM';
  if (cep >= 69900 && cep <= 69999) return 'AC';
  if (cep >= 70000 && cep <= 73699) return 'DF';
  if (cep >= 73700 && cep <= 76799) return 'GO';
  if (cep >= 76800 && cep <= 76999) return 'RO';
  if (cep >= 77000 && cep <= 77999) return 'TO';
  if (cep >= 78000 && cep <= 78899) return 'MT';
  if (cep >= 79000 && cep <= 79999) return 'MS';
  if (cep >= 80000 && cep <= 87999) return 'PR';
  if (cep >= 88000 && cep <= 89999) return 'SC';
  if (cep >= 90000 && cep <= 99999) return 'RS';
  return 'OUTROS';
}

/**
 * Relatórios consolidados para o CMS.
 *
 * Os queries são por SQL agregado quando possível para não trazer linhas
 * cruas grandes ao serviço. Janela de tempo configurável (default 90 dias).
 */
@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Relatório de vendas: KPIs, conversão WhatsApp, top produtos por receita
   * e por unidades, ticket médio por categoria.
   *
   * @param days - Janela em dias (default 90).
   */
  async sales(days = 90) {
    const since = new Date(Date.now() - days * 86400000);

    const [statusGroup, items, perCategory] = await Promise.all([
      this.prisma.order.groupBy({
        by: ['status'],
        where: { createdAt: { gte: since } },
        _count: { _all: true },
        _sum: { total: true },
      }),
      this.prisma.orderItem.findMany({
        where: {
          order: { createdAt: { gte: since }, status: { in: FULFILLED } },
        },
        select: {
          productId: true,
          productName: true,
          quantity: true,
          unitPrice: true,
          order: { select: { id: true } },
        },
      }),
      this.prisma.$queryRaw<
        { categoryId: string; categoryName: string; revenue: number }[]
      >`
        SELECT c.id           AS "categoryId",
               c.name         AS "categoryName",
               COALESCE(SUM(oi.unit_price * oi.quantity), 0)::float AS "revenue"
        FROM order_items oi
          JOIN orders   o ON o.id = oi.order_id
          JOIN products p ON p.id = oi.product_id
          JOIN categories c ON c.id = p.category_id
        WHERE o.created_at >= ${since}
          AND o.status IN ('CONFIRMED','PROCESSING','SHIPPED','DELIVERED')
        GROUP BY c.id, c.name
        ORDER BY revenue DESC
        LIMIT 10
      `,
    ]);

    const counts: Record<string, number> = {};
    const revenue: Record<string, number> = {};
    statusGroup.forEach((g) => {
      counts[g.status] = g._count._all;
      revenue[g.status] = Number(g._sum.total ?? 0);
    });

    const total = Object.values(counts).reduce((s, n) => s + n, 0);
    const fulfilledCount = FULFILLED.reduce(
      (s, st) => s + (counts[st] ?? 0),
      0,
    );
    const totalRevenue = FULFILLED.reduce((s, st) => s + (revenue[st] ?? 0), 0);

    const byProduct = new Map<
      string,
      { id: string; name: string; revenue: number; units: number }
    >();
    items.forEach((i) => {
      const key = i.productId;
      const prev = byProduct.get(key) ?? {
        id: i.productId,
        name: i.productName,
        revenue: 0,
        units: 0,
      };
      prev.revenue += Number(i.unitPrice) * i.quantity;
      prev.units += i.quantity;
      byProduct.set(key, prev);
    });
    const all = [...byProduct.values()];
    const topByRevenue = [...all]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);
    const topByUnits = [...all].sort((a, b) => b.units - a.units).slice(0, 10);

    return {
      windowDays: days,
      kpis: {
        ordersTotal: total,
        ordersFulfilled: fulfilledCount,
        ordersCancelled: counts[OrderStatus.CANCELLED] ?? 0,
        revenue: totalRevenue,
        averageTicket: fulfilledCount ? totalRevenue / fulfilledCount : 0,
        whatsappConversion:
          (counts[OrderStatus.PENDING_WHATSAPP] ?? 0) + fulfilledCount > 0
            ? fulfilledCount /
              ((counts[OrderStatus.PENDING_WHATSAPP] ?? 0) + fulfilledCount)
            : 0,
      },
      countsByStatus: counts,
      topByRevenue,
      topByUnits,
      revenueByCategory: perCategory.map((c) => ({
        ...c,
        revenue: Number(c.revenue),
      })),
    };
  }

  /**
   * Relatório de estoque: variantes em ruptura, slow movers, reservas
   * ativas e valor total parado.
   *
   * @param threshold - Limite de quantidade para considerar "baixo estoque".
   * @param days - Janela de "slow mover" (dias sem venda).
   */
  async stock(threshold = LOW_STOCK_THRESHOLD, days = SLOW_MOVER_DAYS) {
    const since = new Date(Date.now() - days * 86400000);

    const variants = await this.prisma.productVariant.findMany({
      include: {
        size: { include: { product: { select: { id: true, name: true } } } },
        color: true,
      },
    });

    const lowStock = variants
      .filter((v) => v.quantity - v.reserved <= threshold)
      .map((v) => ({
        productId: v.size.product.id,
        productName: v.size.product.name,
        sizeLabel: v.size.label,
        colorName: v.color.name,
        quantity: v.quantity,
        reserved: v.reserved,
        available: v.quantity - v.reserved,
      }))
      .sort((a, b) => a.available - b.available)
      .slice(0, 50);

    const totalUnits = variants.reduce((s, v) => s + v.quantity, 0);
    const totalReserved = variants.reduce((s, v) => s + v.reserved, 0);

    const stockValueRows = await this.prisma.$queryRaw<{ value: number }[]>`
      SELECT COALESCE(SUM(p.price * pv.quantity), 0)::float AS "value"
      FROM product_variants pv
        JOIN product_sizes ps ON ps.id = pv.size_id
        JOIN products      p  ON p.id  = ps.product_id
    `;
    const stockValue = Number(stockValueRows[0]?.value ?? 0);

    const recentlySoldRows = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT DISTINCT oi.product_id AS id
      FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
      WHERE o.created_at >= ${since}
        AND o.status IN ('CONFIRMED','PROCESSING','SHIPPED','DELIVERED')
    `;
    const recentSet = new Set(recentlySoldRows.map((r) => r.id));
    const slowMovers = await this.prisma.product.findMany({
      where: {
        status: ProductStatus.ACTIVE,
        id: { notIn: [...recentSet] },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        price: true,
      },
      orderBy: { createdAt: 'asc' },
      take: 50,
    });

    return {
      threshold,
      windowDays: days,
      totals: { units: totalUnits, reserved: totalReserved, stockValue },
      lowStock,
      slowMovers: slowMovers.map((p) => ({ ...p, price: Number(p.price) })),
    };
  }

  /**
   * Heatmap geográfico: receita e nº de pedidos por UF, derivado de
   * `Order.shippingCep` (primeiro dígito do CEP é faixa regional, mas
   * mapeamos com a tabela de prefixos para UF abaixo).
   *
   * @param days - Janela em dias (default 90).
   */
  async geography(days = 90) {
    const since = new Date(Date.now() - days * 86400000);
    const rows = await this.prisma.$queryRaw<
      { cep_prefix: string; orders: number; revenue: number }[]
    >`
      SELECT LEFT(REPLACE(shipping_cep, '-', ''), 5) AS "cep_prefix",
             COUNT(*)::int                            AS "orders",
             COALESCE(SUM(total), 0)::float           AS "revenue"
      FROM orders
      WHERE created_at >= ${since}
        AND status IN ('CONFIRMED','PROCESSING','SHIPPED','DELIVERED')
        AND shipping_cep IS NOT NULL
      GROUP BY cep_prefix
    `;

    const byState = new Map<
      string,
      { state: string; orders: number; revenue: number }
    >();
    rows.forEach((row) => {
      const state = cepPrefixToUf(row.cep_prefix);
      const prev = byState.get(state) ?? { state, orders: 0, revenue: 0 };
      prev.orders += row.orders;
      prev.revenue += Number(row.revenue);
      byState.set(state, prev);
    });

    return {
      windowDays: days,
      byState: [...byState.values()].sort((a, b) => b.revenue - a.revenue),
    };
  }

  /**
   * Análise de cesta: produtos comprados juntos no mesmo pedido. Útil para
   * sugerir cross-sell na ficha do produto.
   *
   * Limite por pares para não retornar combinação explosiva.
   *
   * @param days - Janela em dias (default 180).
   * @param limit - Máximo de pares retornados (default 30).
   */
  async basketAnalysis(days = 180, limit = 30) {
    const since = new Date(Date.now() - days * 86400000);
    return this.prisma.$queryRaw<
      {
        productAId: string;
        productAName: string;
        productBId: string;
        productBName: string;
        coOccurrences: number;
      }[]
    >`
      SELECT a.product_id   AS "productAId",
             a.product_name AS "productAName",
             b.product_id   AS "productBId",
             b.product_name AS "productBName",
             COUNT(*)::int  AS "coOccurrences"
      FROM order_items a
        JOIN order_items b
          ON a.order_id = b.order_id
         AND a.product_id < b.product_id
        JOIN orders o ON o.id = a.order_id
      WHERE o.created_at >= ${since}
        AND o.status IN ('CONFIRMED','PROCESSING','SHIPPED','DELIVERED')
      GROUP BY a.product_id, a.product_name, b.product_id, b.product_name
      ORDER BY "coOccurrences" DESC
      LIMIT ${limit}
    `;
  }

  /**
   * Top buscas sem resultado — feeds gap de catálogo.
   *
   * @param days - Janela em dias (default 30).
   * @param limit - Máximo de termos retornados (default 20).
   */
  topSearchesWithoutResult(days = 30, limit = 20) {
    const since = new Date(Date.now() - days * 86400000);
    return this.prisma.$queryRaw<{ term: string; count: number }[]>`
      SELECT term, COUNT(*)::int AS count
      FROM search_queries
      WHERE created_at >= ${since}
        AND result_count = 0
      GROUP BY term
      ORDER BY count DESC
      LIMIT ${limit}
    `;
  }

  /**
   * Registra uma busca para alimentar os relatórios.
   *
   * @param term        - Termo pesquisado.
   * @param resultCount - Número de resultados encontrados.
   */
  logSearch(term: string, resultCount: number) {
    return this.prisma.searchQuery.create({
      data: { term: term.toLowerCase().trim().slice(0, 200), resultCount },
    });
  }

  /**
   * Relatório de clientes: novos por mês, top clientes por LTV, taxa de
   * recompra simples (clientes com 2+ pedidos concluídos).
   *
   * @param months - Janela em meses (default 6).
   */
  async customers(months = 6) {
    const since = new Date();
    since.setMonth(since.getMonth() - months);

    const [signups, topByLtv, totalCustomers, repeatCustomers] =
      await Promise.all([
        this.prisma.$queryRaw<{ month: string; count: number }[]>`
          SELECT to_char(created_at, 'YYYY-MM') AS month,
                 COUNT(*)::int AS count
          FROM users
          WHERE role = 'CUSTOMER'
            AND created_at >= ${since}
          GROUP BY month
          ORDER BY month ASC
        `,
        this.prisma.$queryRaw<
          { id: string; name: string; ltv: number; orders: number }[]
        >`
          SELECT u.id, u.name,
                 COALESCE(SUM(o.total), 0)::float AS ltv,
                 COUNT(o.id)::int                  AS orders
          FROM users u
            LEFT JOIN orders o
              ON o.customer_id = u.id
             AND o.status IN ('CONFIRMED','PROCESSING','SHIPPED','DELIVERED')
          WHERE u.role = 'CUSTOMER'
          GROUP BY u.id, u.name
          ORDER BY ltv DESC
          LIMIT 10
        `,
        this.prisma.user.count({ where: { role: 'CUSTOMER' } }),
        this.prisma.$queryRaw<{ count: number }[]>`
          SELECT COUNT(*)::int AS count
          FROM (
            SELECT customer_id
            FROM orders
            WHERE customer_id IS NOT NULL
              AND status IN ('CONFIRMED','PROCESSING','SHIPPED','DELIVERED')
            GROUP BY customer_id
            HAVING COUNT(*) >= 2
          ) repeats
        `,
      ]);

    const repeats = Number(repeatCustomers[0]?.count ?? 0);
    return {
      windowMonths: months,
      signupsByMonth: signups,
      topByLifetimeValue: topByLtv.map((r) => ({ ...r, ltv: Number(r.ltv) })),
      totals: {
        customers: totalCustomers,
        repeatBuyers: repeats,
        repeatRate: totalCustomers ? repeats / totalCustomers : 0,
      },
    };
  }
}
