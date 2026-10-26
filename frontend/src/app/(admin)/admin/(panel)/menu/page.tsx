'use client';

import { Reorder, useDragControls } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Edit,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { useConfirm } from '@/components/molecules/ConfirmDialog';
import { EmptyState } from '@/components/molecules/EmptyState';
import { NavItemFormModal } from '@/components/organisms/NavItemFormModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  useAdminNav,
  useDeleteNavItem,
  useReorderNavItems,
} from '@/hooks/useAdminNav';
import type { NavItemAdmin } from '@/types/admin';

/** Skeleton para item de menu arrastável. Reproduz a estrutura de NavRootRow. */
function NavRowSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-background">
      <div className="flex items-center gap-3 px-4 py-3">
        <Skeleton className="size-4 shrink-0" />
        <Skeleton className="size-4 shrink-0" />
        <Skeleton className="h-4 w-32 flex-1" />
        <Skeleton className="hidden h-3 w-24 sm:block" />
        <Skeleton className="hidden h-5 w-20 rounded-full lg:flex" />
        <div className="flex items-center gap-1">
          <Skeleton className="size-8 rounded-md" />
          <Skeleton className="size-8 rounded-md" />
          <Skeleton className="size-8 rounded-md" />
        </div>
      </div>
    </div>
  );
}

/** Item de topo arrastável na lista do CMS. */
function NavRootRow({
  item,
  onEdit,
  onDelete,
  onAddChild,
}: {
  item: NavItemAdmin;
  onEdit: (item: NavItemAdmin) => void;
  onDelete: (item: NavItemAdmin) => void;
  onAddChild: (parentId: string) => void;
}) {
  const controls = useDragControls();
  const [expanded, setExpanded] = useState(false);

  const linkLabel =
    item.category?.name ?? item.collection?.name ?? item.href ?? '—';

  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      className="select-none"
    >
      <div className="rounded-lg border border-border bg-background">
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            type="button"
            aria-label="Reordenar"
            className="cursor-grab touch-none text-muted-foreground/50 hover:text-muted-foreground active:cursor-grabbing"
            onPointerDown={(e) => controls.start(e)}
          >
            <GripVertical className="size-4" aria-hidden />
          </button>

          <button
            type="button"
            className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? 'Recolher' : 'Expandir'}
          >
            {item.children.length > 0 ? (
              expanded ? (
                <ChevronDown className="size-4" />
              ) : (
                <ChevronRight className="size-4" />
              )
            ) : (
              <span className="size-4" />
            )}
          </button>

          <span className="flex-1 text-sm font-medium">{item.label}</span>

          <span className="hidden text-xs text-muted-foreground sm:block">
            {linkLabel}
          </span>

          {item.featuredCollection1 && (
            <Badge variant="secondary" className="hidden text-xs lg:flex">
              {item.featuredCollection1.name}
            </Badge>
          )}
          {item.featuredCollection2 && (
            <Badge variant="secondary" className="hidden text-xs lg:flex">
              {item.featuredCollection2.name}
            </Badge>
          )}

          <div className="flex items-center gap-1">
            <Button
              size="icon"
              variant="ghost"
              className="size-8"
              onClick={() => onAddChild(item.id)}
              aria-label="Adicionar subitem"
            >
              <Plus className="size-3.5" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="size-8"
              onClick={() => onEdit(item)}
              aria-label="Editar"
            >
              <Edit className="size-3.5" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="size-8 text-destructive hover:text-destructive"
              onClick={() => onDelete(item)}
              aria-label="Remover"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        </div>

        {expanded && item.children.length > 0 && (
          <div className="border-t border-border/50">
            {item.children.map((child) => (
              <div
                key={child.id}
                className="flex items-center gap-3 border-b border-border/30 px-4 py-2.5 pl-10 last:border-0"
              >
                <span className="flex-1 text-sm text-muted-foreground">
                  {child.label}
                </span>
                <span className="hidden text-xs text-muted-foreground sm:block">
                  {child.href}
                </span>
                <div className="flex gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-7"
                    onClick={() => onEdit(child)}
                    aria-label="Editar subitem"
                  >
                    <Edit className="size-3" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-7 text-destructive hover:text-destructive"
                    onClick={() => onDelete(child)}
                    aria-label="Remover subitem"
                  >
                    <Trash2 className="size-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Reorder.Item>
  );
}

/** Página de gestão do menu de navegação da vitrine. */
export default function NavMenuPage() {
  const { data, isLoading } = useAdminNav();
  const remove = useDeleteNavItem();
  const reorder = useReorderNavItems();
  const confirm = useConfirm();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<NavItemAdmin | undefined>();
  const [addingChildFor, setAddingChildFor] = useState<string | undefined>();

  const roots = (data ?? []).filter((i) => !i.parentId);

  const openCreate = () => {
    setEditing(undefined);
    setAddingChildFor(undefined);
    setModalOpen(true);
  };

  const openEdit = (item: NavItemAdmin) => {
    setEditing(item);
    setAddingChildFor(undefined);
    setModalOpen(true);
  };

  const openAddChild = (parentId: string) => {
    setEditing(undefined);
    setAddingChildFor(parentId);
    setModalOpen(true);
  };

  const handleDelete = async (item: NavItemAdmin) => {
    const hasChildren = (item.children?.length ?? 0) > 0;
    const ok = await confirm({
      title: 'Remover item?',
      description: hasChildren
        ? `"${item.label}" tem ${item.children.length} subitem(ns) que também serão removidos.`
        : `"${item.label}" será removido do menu.`,
      confirmLabel: 'Remover',
    });
    if (ok) remove.mutate(item.id);
  };

  const handleReorder = (newOrder: NavItemAdmin[]) => {
    reorder.mutate(newOrder.map((i) => i.id));
  };

  return (
    <div>
      <AdminPageHeader
        title="Menu de navegação"
        description="Configure os itens e subitens exibidos no topo da vitrine."
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden />
            Novo item
          </Button>
        }
      />

      {isLoading ? (
        <Card className="divide-y divide-border overflow-hidden p-0">
          <div className={cn('space-y-2 p-4')}>
            {Array.from({ length: 5 }).map((_, i) => (
              <NavRowSkeleton key={i} />
            ))}
          </div>
        </Card>
      ) : roots.length === 0 ? (
        <EmptyState
          title="Nenhum item de menu"
          description="Crie itens de topo e adicione subitens de categorias ou coleções."
          action={<Button onClick={openCreate}>Criar primeiro item</Button>}
        />
      ) : (
        <Card className="divide-y divide-border overflow-hidden p-0">
          <Reorder.Group
            axis="y"
            values={roots}
            onReorder={handleReorder}
            className={cn('space-y-2 p-4')}
          >
            {roots.map((item) => (
              <NavRootRow
                key={item.id}
                item={item}
                onEdit={openEdit}
                onDelete={handleDelete}
                onAddChild={openAddChild}
              />
            ))}
          </Reorder.Group>
        </Card>
      )}

      <NavItemFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        item={editing}
        parentId={addingChildFor}
      />
    </div>
  );
}
