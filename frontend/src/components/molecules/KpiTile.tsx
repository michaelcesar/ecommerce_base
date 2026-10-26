import { Card, CardContent } from '@/components/ui/card';

/**
 * Tile de KPI dos dashboards do CMS.
 *
 * Exibe um rótulo curto em caixa alta e o valor em destaque, padronizando os
 * indicadores numéricos dos relatórios (vendas, estoque, clientes).
 *
 * @param props.label - Rótulo do indicador.
 * @param props.value - Valor já formatado para exibição.
 */
export function KpiTile({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </p>
        <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
      </CardContent>
    </Card>
  );
}
