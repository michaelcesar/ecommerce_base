import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { CatalogInsights } from '@/components/organisms/CatalogInsights';
import { CustomersReport } from '@/components/organisms/CustomersReport';
import { GeographyReport } from '@/components/organisms/GeographyReport';
import { SalesReport } from '@/components/organisms/SalesReport';
import { StockReport } from '@/components/organisms/StockReport';

/** Tela única de relatórios: todos os dashboards consolidados. */
export default function ReportsPage() {
  return (
    <div>
      <AdminPageHeader
        title="Relatórios"
        description="Análises consolidadas do desempenho da loja."
      />

      <div className="space-y-12">
        <SalesReport />
        <StockReport />
        <CustomersReport />
        <GeographyReport />
        <CatalogInsights />
      </div>
    </div>
  );
}
