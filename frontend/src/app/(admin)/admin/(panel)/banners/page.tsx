'use client';

import { Reorder, useDragControls } from 'framer-motion';
import { GripVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState, type PointerEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { useConfirm } from '@/components/molecules/ConfirmDialog';
import { EmptyState } from '@/components/molecules/EmptyState';
import { BannerFormModal } from '@/components/organisms/BannerFormModal';
import {
  useAdminBanners,
  useDeleteBanner,
  useReorderBanners,
} from '@/hooks/useAdminBanners';
import type { Banner } from '@/types/admin';

/**
 * Página de gestão de banners.
 *
 * Lista os banners em cartões com pré-visualização da imagem e suporte a
 * arrastar-e-soltar para reordenar (a posição é persistida em lote via
 * `useReorderBanners`). O modal cobre criação e edição.
 */
export default function BannersAdminPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | undefined>(undefined);

  const { data: bannersData, isLoading } = useAdminBanners({ limit: 100 });
  const banners = bannersData?.items;
  const remove = useDeleteBanner();
  const reorder = useReorderBanners();
  const confirm = useConfirm();

  const [order, setOrder] = useState<Banner[]>([]);

  useEffect(() => {
    setOrder(banners ?? []);
  }, [banners]);

  const openCreate = () => {
    setEditing(undefined);
    setModalOpen(true);
  };

  const openEdit = (banner: Banner) => {
    setEditing(banner);
    setModalOpen(true);
  };

  const handleDelete = async (banner: Banner) => {
    const ok = await confirm({
      title: 'Remover destaque?',
      description: 'O banner sairá imediatamente da home.',
      confirmLabel: 'Remover',
    });
    if (ok) remove.mutate(banner.id);
  };

  const persistOrder = () => {
    const ids = order.map((b) => b.id);
    const previousIds = (banners ?? []).map((b) => b.id);
    if (!ids.length || ids.join('|') === previousIds.join('|')) return;
    reorder.mutate(ids);
  };

  return (
    <div>
      <AdminPageHeader
        title="Banners"
        description="Banners exibidos no topo da home. Arraste para reordenar."
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            Novo destaque
          </Button>
        }
      />

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="flex items-center gap-4 p-3">
              <Skeleton className="size-5" />
              <Skeleton className="aspect-[16/7] h-16 w-28 rounded-md" />
              <Skeleton className="h-4 w-40 flex-1" />
              <div className="flex shrink-0 gap-2">
                <Skeleton className="size-8 rounded-md" />
                <Skeleton className="size-8 rounded-md" />
              </div>
            </Card>
          ))}
        </div>
      ) : order.length === 0 ? (
        <EmptyState
          title="Nenhum destaque"
          description="Adicione banners para a home da vitrine."
          action={
            <Button onClick={openCreate}>
              <Plus className="size-4" aria-hidden="true" />
              Novo destaque
            </Button>
          }
        />
      ) : (
        <Reorder.Group
          axis="y"
          values={order}
          onReorder={setOrder}
          className="flex flex-col gap-3"
        >
          {order.map((banner) => (
            <BannerTile
              key={banner.id}
              banner={banner}
              onEdit={() => openEdit(banner)}
              onDelete={() => handleDelete(banner)}
              onCommit={persistOrder}
            />
          ))}
        </Reorder.Group>
      )}

      <BannerFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        banner={editing}
      />
    </div>
  );
}

/**
 * Linha arrastável de um destaque.
 *
 * Layout horizontal: handle de arraste à esquerda, thumbnail, nome +
 * descrição interna, status (Ativo/Inativo) e ações à direita. O arraste só
 * inicia pelo handle (o resto da linha fica clicável sem disparar drag); ao
 * soltar, persiste a nova ordem.
 *
 * @param props.banner   - Banner exibido.
 * @param props.onEdit   - Abre o modal de edição.
 * @param props.onDelete - Confirmação + remoção.
 * @param props.onCommit - Persiste a ordem atual (chamado no `dragEnd`).
 */
function BannerTile({
  banner,
  onEdit,
  onDelete,
  onCommit,
}: {
  banner: Banner;
  onEdit: () => void;
  onDelete: () => void;
  onCommit: () => void;
}) {
  const controls = useDragControls();
  const startDrag = (event: PointerEvent<HTMLButtonElement>) => {
    controls.start(event);
  };

  return (
    <Reorder.Item
      value={banner}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onCommit}
    >
      <Card className="flex items-center gap-4 p-3">
        <button
          type="button"
          aria-label="Arrastar para reordenar"
          onPointerDown={startDrag}
          className="cursor-grab rounded p-1 text-muted-foreground hover:text-foreground active:cursor-grabbing"
        >
          <GripVertical className="size-5" aria-hidden="true" />
        </button>

        <div className="relative aspect-[16/7] h-16 w-28 shrink-0 overflow-hidden rounded-md bg-muted">
          <Image
            src={banner.imageUrl}
            alt={banner.title ?? 'Destaque'}
            fill
            sizes="112px"
            className="object-cover"
            unoptimized
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">
            {banner.title || (
              <span className="italic text-muted-foreground">Sem nome</span>
            )}
          </p>
          {banner.subtitle ? (
            <p className="truncate text-xs text-muted-foreground">
              {banner.subtitle}
            </p>
          ) : null}
        </div>

        <span className="shrink-0 text-xs font-medium text-muted-foreground">
          {banner.isActive ? 'Ativo' : 'Inativo'}
        </span>

        <div className="flex shrink-0 gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onEdit}
            aria-label="Editar destaque"
          >
            <Pencil className="size-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            aria-label="Remover destaque"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </Card>
    </Reorder.Item>
  );
}
