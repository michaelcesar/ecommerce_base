import type { ReactNode } from 'react';

/**
 * Cabeçalho padrão das páginas do CMS.
 *
 * Alinha título, descrição opcional e uma ação à direita (ex.: botão "Novo"),
 * mantendo consistência entre as telas de gestão.
 *
 * @param props.title - Título da página.
 * @param props.description - Texto auxiliar opcional.
 * @param props.action - Elemento de ação opcional (geralmente um botão).
 */
export function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl">{title}</h1>
        {description ? (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
