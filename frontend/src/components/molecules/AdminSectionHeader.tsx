import type { ReactNode } from 'react';

/**
 * Cabeçalho de seção dentro de uma página do CMS.
 *
 * Espelha o {@link AdminPageHeader}, porém em nível de seção (`h2`), para compor
 * múltiplos blocos numa mesma tela (ex.: dashboards de relatórios empilhados)
 * sem duplicar mais de um `h1` na página.
 *
 * @param props.title - Título da seção.
 * @param props.description - Texto auxiliar opcional.
 * @param props.action - Elemento de ação opcional (ex.: filtro ou export).
 */
export function AdminSectionHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-xl">{title}</h2>
        {description ? (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
