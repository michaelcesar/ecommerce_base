import { PackageOpen } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * Estado vazio padrão para listagens sem resultados.
 *
 * Comunica a ausência de itens de forma elegante, com ícone, título e descrição
 * opcional, além de uma ação opcional (ex.: limpar filtros).
 *
 * @param props.title - Mensagem principal.
 * @param props.description - Texto auxiliar opcional.
 * @param props.action - Elemento de ação opcional.
 */
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
      <PackageOpen
        className="size-8 text-muted-foreground"
        strokeWidth={1.25}
        aria-hidden="true"
      />
      <p className="mt-4 text-base font-medium">{title}</p>
      {description ? (
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
