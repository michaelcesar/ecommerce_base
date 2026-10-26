import { Skeleton } from '@/components/ui/skeleton';

/**
 * Skeleton de carregamento para as páginas do painel administrativo.
 *
 * Renderizado automaticamente pelo Next.js enquanto a página estiver
 * suspensa (Server Components buscando dados). Simula o layout típico
 * de uma página admin: cabeçalho + filtros + tabela.
 */
export default function AdminPanelLoading() {
  return (
    <div className="p-6 md:p-8">
      <div className="mb-8 flex items-center gap-3">
        <Skeleton className="size-6 rounded" />
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3.5 w-64" />
        </div>
      </div>

      <div className="mb-4 flex gap-2">
        <Skeleton className="h-9 w-64 rounded-md" />
        <Skeleton className="h-9 w-28 rounded-md" />
      </div>

      <div className="overflow-hidden rounded-lg border">
        <div className="border-b bg-muted/40 px-4 py-3">
          <div className="flex gap-6">
            {[80, 120, 90, 100, 60].map((w, i) => (
              <Skeleton key={i} className="h-3.5" style={{ width: w }} />
            ))}
          </div>
        </div>
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-6 border-b px-4 py-4 last:border-0"
          >
            <Skeleton className="size-10 rounded-md shrink-0" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="ml-auto h-7 w-20 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}
