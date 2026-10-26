'use client';

import { Copy, Expand, Search, Trash2, X } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { toast } from 'sonner';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { useConfirm } from '@/components/molecules/ConfirmDialog';
import { Dropzone } from '@/components/molecules/Dropzone';
import { EmptyState } from '@/components/molecules/EmptyState';
import { TablePagination } from '@/components/molecules/TablePagination';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useDeleteMedia,
  useMediaLibrary,
  useUploadMedia,
} from '@/hooks/useMedia';
import { formatBytes } from '@/lib/utils';
import type { MediaObject } from '@/types/admin';

/** Itens por página — 4 linhas × 5 colunas no layout xl. */
const PAGE_SIZE = 20;

/** Skeleton para um card de mídia. */
function MediaCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="flex items-center justify-between gap-2 px-2.5 py-2">
        <div className="min-w-0 flex-1 space-y-1">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-2.5 w-12" />
        </div>
        <div className="flex shrink-0 gap-0.5">
          <Skeleton className="size-6 rounded" />
          <Skeleton className="size-6 rounded" />
        </div>
      </div>
    </Card>
  );
}

/**
 * Biblioteca de mídia do CMS.
 *
 * Lista os arquivos com paginação e busca server-side, aceita uploads por
 * arrastar-e-soltar, permite copiar a URL pública, remover e ampliar arquivos.
 */
export default function MediaAdminPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [preview, setPreview] = useState<MediaObject | null>(null);

  const { data, isLoading } = useMediaLibrary({
    page,
    limit: PAGE_SIZE,
    search: search || undefined,
  });

  const upload = useUploadMedia();
  const remove = useDeleteMedia();
  const confirm = useConfirm();

  const items = data?.items ?? [];
  const meta = data?.meta;

  const handleUpload = (files: File[]) => {
    files.forEach((file) => upload.mutate(file));
  };

  const copy = async (url: string) => {
    await navigator.clipboard.writeText(url);
    toast.success('URL copiada.');
  };

  const handleDelete = async (key: string) => {
    const ok = await confirm({
      title: 'Remover arquivo?',
      description:
        'O arquivo sairá da biblioteca. Imagens referenciando-o ficarão quebradas.',
      confirmLabel: 'Remover',
    });
    if (ok) remove.mutate(key);
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <>
      <AdminPageHeader
        title="Biblioteca de mídia"
        description="Centralize as imagens reutilizáveis da loja."
      />

      <div className="mb-6">
        <Dropzone
          onFiles={handleUpload}
          disabled={upload.isPending}
          hint={
            upload.isPending ? 'Enviando…' : 'Solte vários arquivos de uma vez'
          }
        />
      </div>

      <div className="w-full overflow-hidden rounded-lg border border-border">
        <div className="flex items-center justify-between gap-4 border-b border-border bg-muted/30 px-4 py-3">
          <div className="w-full max-w-sm">
            <Input
              placeholder="Buscar por nome…"
              leftIcon={<Search />}
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>
          {!isLoading && meta && (
            <span className="shrink-0 text-sm text-muted-foreground">
              {meta.total} arquivo{meta.total !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        <div className="p-4">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 10 }).map((_, i) => (
                <MediaCardSkeleton key={i} />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="py-10">
              <EmptyState
                title={search ? 'Nenhum resultado' : 'Biblioteca vazia'}
                description={
                  search
                    ? `Nenhuma imagem encontrada para "${search}".`
                    : 'Faça o upload de imagens para reutilizá-las nos formulários.'
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {items.map((item) => {
                const name = item.key.split('/').pop() ?? item.key;
                return (
                  <Card
                    key={item.key}
                    className="group overflow-hidden transition-shadow hover:shadow-md"
                  >
                    <div className="relative aspect-square bg-muted">
                      <Image
                        src={item.url}
                        alt={name}
                        fill
                        sizes="220px"
                        className="object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                        unoptimized
                      />
                      <button
                        type="button"
                        aria-label="Ampliar imagem"
                        onClick={() => setPreview(item)}
                        className="absolute right-1.5 top-1.5 rounded bg-background/80 p-1 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100"
                      >
                        <Expand className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                      <div className="min-w-0">
                        <p
                          className="truncate text-xs font-medium leading-tight"
                          title={name}
                        >
                          {name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {formatBytes(item.size)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          aria-label="Copiar URL"
                          onClick={() => copy(item.url)}
                          className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          <Copy className="size-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label="Remover arquivo"
                          onClick={() => handleDelete(item.key)}
                          className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {meta && meta.totalPages > 1 && (
          <div className="border-t border-border px-4 pb-2">
            <TablePagination
              page={page}
              totalPages={meta.totalPages}
              total={meta.total}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visualização da imagem"
          className="fixed inset-0 z-[var(--app-z-modal)] flex items-center justify-center bg-foreground/60 p-4 backdrop-blur-sm"
          onClick={() => setPreview(null)}
        >
          <div
            className="relative flex max-h-[90vh] max-w-5xl flex-col overflow-hidden rounded-xl bg-background shadow-[var(--shadow-xl)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {preview.key.split('/').pop()}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatBytes(preview.size)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label="Copiar URL"
                  onClick={() => copy(preview.url)}
                  className="rounded-md px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  Copiar URL
                </button>
                <button
                  type="button"
                  aria-label="Fechar"
                  onClick={() => setPreview(null)}
                  className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="relative min-h-0 flex-1 overflow-auto bg-muted/30 p-2">
              <img
                src={preview.url}
                alt={preview.key.split('/').pop()}
                className="mx-auto block max-h-[75vh] max-w-full rounded object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
