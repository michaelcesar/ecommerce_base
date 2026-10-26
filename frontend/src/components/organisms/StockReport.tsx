'use client';

import { AlertTriangle, Download, Snowflake } from 'lucide-react';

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
import { useStockReport } from '@/hooks/useReports';
import { downloadCsv, toCsv } from '@/lib/csv';
import { formatCurrency } from '@/lib/utils';

/** Dashboard de estoque (ruptura por variante + slow movers). */
export function StockReport() {
  const { data, isLoading } = useStockReport(3, 60);

  const exportCsv = () => {
    if (!data) return;
    const csv = toCsv(data.lowStock, [
      { key: 'productName', label: 'Produto' },
      { key: 'sizeLabel', label: 'Tamanho' },
      { key: 'colorName', label: 'Cor' },
      { key: 'quantity', label: 'Qtd' },
      { key: 'reserved', label: 'Reservado' },
      { key: 'available', label: 'Disponível' },
    ]);
    downloadCsv('estoque-ruptura.csv', csv);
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
        title="Estoque"
        description="Ruptura por variante, slow movers e valor total parado."
        action={
          <Button variant="outline" onClick={exportCsv}>
            <Download className="size-4" aria-hidden="true" />
            CSV
          </Button>
        }
      />

      <div className="mb-8 grid grid-cols-1 gap-3 md:grid-cols-3">
        <KpiTile
          label="Unidades em estoque"
          value={String(data.totals.units)}
        />
        <KpiTile label="Reservadas" value={String(data.totals.reserved)} />
        <KpiTile
          label="Valor parado"
          value={formatCurrency(data.totals.stockValue)}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="size-4 text-amber-500" />
              Ruptura (≤ {data.threshold})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.lowStock.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Sem variantes em risco. Bom trabalho.
              </p>
            ) : (
              <div className="max-h-96 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Variante</TableHead>
                      <TableHead className="text-right">Disp.</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.lowStock.map((row, i) => (
                      <TableRow key={`${row.productId}-${row.sizeLabel}-${i}`}>
                        <TableCell>
                          <p className="text-sm">{row.productName}</p>
                          <p className="text-xs text-muted-foreground">
                            {row.sizeLabel} / {row.colorName}
                          </p>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {row.available}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Snowflake className="size-4 text-sky-500" />
              Slow movers ({data.windowDays}d)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.slowMovers.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Todos os produtos venderam algo na janela.
              </p>
            ) : (
              <div className="max-h-96 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produto</TableHead>
                      <TableHead className="text-right">Preço</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.slowMovers.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell>
                          <a
                            href={`/produtos/${p.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm hover:underline"
                          >
                            {p.name}
                          </a>
                          <p className="text-xs text-muted-foreground">
                            desde{' '}
                            {new Date(p.createdAt).toLocaleDateString('pt-BR')}
                          </p>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCurrency(p.price)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
