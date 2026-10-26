'use client';

import { Download } from 'lucide-react';

import { AdminSectionHeader } from '@/components/molecules/AdminSectionHeader';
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
import { useBasketReport, useTopSearches } from '@/hooks/useReports';
import { downloadCsv, toCsv } from '@/lib/csv';

/** Insights de catálogo: análise de cesta + top buscas sem resultado. */
export function CatalogInsights() {
  const basket = useBasketReport(180, 30);
  const searches = useTopSearches(30, 20);

  const exportBasketCsv = () => {
    if (!basket.data) return;
    const csv = toCsv(basket.data, [
      { key: 'productAName', label: 'Produto A' },
      { key: 'productBName', label: 'Produto B' },
      { key: 'coOccurrences', label: 'Co-ocorrências' },
    ]);
    downloadCsv('analise-de-cesta.csv', csv);
  };

  const exportSearchesCsv = () => {
    if (!searches.data) return;
    const csv = toCsv(searches.data, [
      { key: 'term', label: 'Termo' },
      { key: 'count', label: 'Buscas' },
    ]);
    downloadCsv('buscas-sem-resultado.csv', csv);
  };

  return (
    <section>
      <AdminSectionHeader
        title="Insights de catálogo"
        description="Pares de produtos comprados juntos e termos buscados sem resultado."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Comprados juntos (180d)</CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={exportBasketCsv}
              disabled={!basket.data}
            >
              <Download className="size-4" aria-hidden="true" />
              CSV
            </Button>
          </CardHeader>
          <CardContent>
            {basket.isLoading ? (
              <Skeleton className="h-80 w-full" />
            ) : !basket.data || basket.data.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Sem dados suficientes ainda.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produto A</TableHead>
                    <TableHead>Produto B</TableHead>
                    <TableHead className="text-right">×</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {basket.data.map((pair, index) => (
                    <TableRow
                      key={`${pair.productAId}-${pair.productBId}-${index}`}
                    >
                      <TableCell className="text-sm">
                        {pair.productAName}
                      </TableCell>
                      <TableCell className="text-sm">
                        {pair.productBName}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {pair.coOccurrences}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">
              Buscas sem resultado (30d)
            </CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={exportSearchesCsv}
              disabled={!searches.data}
            >
              <Download className="size-4" aria-hidden="true" />
              CSV
            </Button>
          </CardHeader>
          <CardContent>
            {searches.isLoading ? (
              <Skeleton className="h-80 w-full" />
            ) : !searches.data || searches.data.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Sem termos sem resultado — bom sinal.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Termo</TableHead>
                    <TableHead className="text-right">Buscas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {searches.data.map((entry) => (
                    <TableRow key={entry.term}>
                      <TableCell className="font-mono text-sm">
                        {entry.term}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {entry.count}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
