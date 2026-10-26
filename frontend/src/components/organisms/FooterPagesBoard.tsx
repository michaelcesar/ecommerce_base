'use client';

import { Reorder, useDragControls } from 'framer-motion';
import { Edit, ExternalLink, GripVertical, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type PointerEvent } from 'react';

import { useConfirm } from '@/components/molecules/ConfirmDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useDeletePage, useReorderPages } from '@/hooks/useAdminPages';
import {
  PAGE_FOOTER_GROUP_LABEL,
  PAGE_FOOTER_GROUPS,
} from '@/lib/page-footer-groups';
import type { InstitutionalPage, PageFooterGroup } from '@/types/admin';

type GroupedPages = Record<PageFooterGroup, InstitutionalPage[]>;

/**
 * Agrupa as páginas por bloco do rodapé, preservando a ordem de posição vinda
 * da API e garantindo uma entrada (ainda que vazia) para cada bloco.
 *
 * @param pages - Páginas do CMS.
 * @returns Mapa bloco → páginas ordenadas.
 */
function groupPages(pages: InstitutionalPage[]): GroupedPages {
  const grouped = Object.fromEntries(
    PAGE_FOOTER_GROUPS.map((group) => [group, [] as InstitutionalPage[]]),
  ) as GroupedPages;
  for (const page of pages) grouped[page.footerGroup]?.push(page);
  return grouped;
}

/**
 * Quadro de páginas institucionais organizado pelos blocos do rodapé.
 *
 * Cada bloco (Institucional, Ajuda, Contato, Sobre nós) lista suas páginas e
 * permite criar uma nova já atribuída ao bloco. A ordem é definida por arraste
 * (framer-motion {@link Reorder}); ao soltar, a nova ordem é persistida via
 * {@link useReorderPages}. O estado local espelha as props para refletir
 * imediatamente o arraste e ressincroniza após criações/edições/remoções.
 *
 * @param props.pages - Todas as páginas do CMS.
 * @param props.onCreate - Abre o formulário de criação para um bloco.
 * @param props.onEdit - Abre o formulário de edição de uma página.
 */
export function FooterPagesBoard({
  pages,
  onCreate,
  onEdit,
}: {
  pages: InstitutionalPage[];
  onCreate: (group: PageFooterGroup) => void;
  onEdit: (page: InstitutionalPage) => void;
}) {
  const reorder = useReorderPages();
  const remove = useDeletePage();
  const confirm = useConfirm();

  const [grouped, setGrouped] = useState<GroupedPages>(() => groupPages(pages));
  const groupedRef = useRef(grouped);
  groupedRef.current = grouped;

  useEffect(() => {
    setGrouped(groupPages(pages));
  }, [pages]);

  const handleReorder = (group: PageFooterGroup, next: InstitutionalPage[]) => {
    setGrouped((prev) => ({ ...prev, [group]: next }));
  };

  const persist = (group: PageFooterGroup) => {
    reorder.mutate(groupedRef.current[group].map((page) => page.id));
  };

  const handleDelete = async (page: InstitutionalPage) => {
    const ok = await confirm({
      title: 'Remover página?',
      description: `A página "${page.title}" sairá do rodapé e perderá sua URL pública.`,
      confirmLabel: 'Remover',
    });
    if (ok) remove.mutate(page.id);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {PAGE_FOOTER_GROUPS.map((group) => {
        const items = grouped[group];
        return (
          <section
            key={group}
            className="flex flex-col rounded-xl border border-border bg-surface/50"
          >
            <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold">
                  {PAGE_FOOTER_GROUP_LABEL[group]}
                </h2>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                  {items.length}
                </span>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onCreate(group)}
              >
                <Plus className="size-4" aria-hidden="true" />
                Nova
              </Button>
            </header>

            <div className="p-3">
              {items.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border/60 py-8 text-center text-xs text-muted-foreground">
                  Nenhuma página neste bloco.
                </div>
              ) : (
                <Reorder.Group
                  axis="y"
                  values={items}
                  onReorder={(next) => handleReorder(group, next)}
                  className="space-y-2"
                >
                  {items.map((page) => (
                    <PageRow
                      key={page.id}
                      page={page}
                      onEdit={onEdit}
                      onDelete={handleDelete}
                      onDragEnd={() => persist(group)}
                    />
                  ))}
                </Reorder.Group>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/**
 * Linha arrastável de uma página dentro de um bloco.
 *
 * O arraste parte exclusivamente da alça (`dragListener={false}` +
 * {@link useDragControls}), preservando os cliques dos botões de ação.
 *
 * @param props.page - Página exibida.
 * @param props.onEdit - Abre a edição.
 * @param props.onDelete - Remove a página (com confirmação).
 * @param props.onDragEnd - Persiste a nova ordem ao soltar.
 */
function PageRow({
  page,
  onEdit,
  onDelete,
  onDragEnd,
}: {
  page: InstitutionalPage;
  onEdit: (page: InstitutionalPage) => void;
  onDelete: (page: InstitutionalPage) => void;
  onDragEnd: () => void;
}) {
  const controls = useDragControls();

  const startDrag = (event: PointerEvent) => {
    event.preventDefault();
    controls.start(event);
  };

  return (
    <Reorder.Item
      value={page}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDragEnd}
      className="flex items-center gap-2 rounded-lg border border-border bg-background p-2.5 shadow-sm"
    >
      <button
        type="button"
        onPointerDown={startDrag}
        aria-label={`Arrastar "${page.title}" para reordenar`}
        className="cursor-grab touch-none text-muted-foreground transition-colors hover:text-foreground active:cursor-grabbing"
      >
        <GripVertical className="size-4" aria-hidden="true" />
      </button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{page.title}</p>
        <p className="truncate font-mono text-xs text-muted-foreground">
          /pages/{page.slug}
        </p>
      </div>

      <Badge variant={page.isPublished ? 'default' : 'secondary'}>
        {page.isPublished ? 'Publicada' : 'Rascunho'}
      </Badge>

      <div className="flex items-center gap-1">
        {page.isPublished && (
          <Button asChild size="icon" variant="ghost" aria-label="Abrir">
            <Link href={`/pages/${page.slug}`} target="_blank">
              <ExternalLink className="size-4" />
            </Link>
          </Button>
        )}
        <Button
          size="icon"
          variant="ghost"
          aria-label="Editar"
          onClick={() => onEdit(page)}
        >
          <Edit className="size-4" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Remover"
          onClick={() => onDelete(page)}
          className="text-destructive hover:text-destructive"
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </Reorder.Item>
  );
}
