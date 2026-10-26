'use client';

import { Check, ImageIcon, Search, Upload } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';

import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useMediaLibrary, useUploadMedia } from '@/hooks/useMedia';
import { cn } from '@/lib/utils';

/**
 * Modal de seleção de mídia — exibe a galeria de arquivos já enviados e
 * permite fazer upload de novas imagens.
 *
 * Modo padrão (single): `onSelect` é chamado com a URL escolhida ao confirmar.
 * Modo multi: `multiSelect=true` + `onSelectMany` — permite marcar várias.
 *
 * @param props.open - Controla a visibilidade do modal.
 * @param props.onClose - Fecha o modal sem confirmar.
 * @param props.onSelect - Recebe a URL da imagem (modo single).
 * @param props.onSelectMany - Recebe as URLs selecionadas (modo multi).
 * @param props.multiSelect - Habilita seleção múltipla.
 * @param props.currentUrl - URL da imagem atualmente vinculada (single).
 */
export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  onSelectMany,
  multiSelect = false,
  currentUrl,
}: {
  open: boolean;
  onClose: () => void;
  onSelect?: (url: string) => void;
  onSelectMany?: (urls: string[]) => void;
  multiSelect?: boolean;
  currentUrl?: string;
}) {
  const [search, setSearch] = useState('');
  const [selectedUrls, setSelectedUrls] = useState<string[]>(
    currentUrl ? [currentUrl] : [],
  );

  const { data, isLoading } = useMediaLibrary({
    limit: 100,
    search: search || undefined,
  });
  const items = data?.items ?? [];
  const upload = useUploadMedia();
  const fileRef = useRef<HTMLInputElement>(null);

  const toggleUrl = (url: string) => {
    if (multiSelect) {
      setSelectedUrls((prev) =>
        prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url],
      );
    } else {
      setSelectedUrls([url]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    upload.mutate(file, {
      onSuccess: (result) => {
        if (multiSelect) {
          setSelectedUrls((prev) => [...prev, result.url]);
        } else {
          setSelectedUrls([result.url]);
        }
      },
    });
    e.target.value = '';
  };

  const handleConfirm = () => {
    if (multiSelect) {
      if (selectedUrls.length > 0) {
        onSelectMany?.(selectedUrls);
        onClose();
      }
    } else {
      if (selectedUrls[0]) {
        onSelect?.(selectedUrls[0]);
        onClose();
      }
    }
  };

  const handleClose = () => {
    setSearch('');
    setSelectedUrls(currentUrl ? [currentUrl] : []);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Biblioteca de mídia"
      className="max-w-3xl"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <Input
              placeholder="Buscar por nome…"
              leftIcon={<Search />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => fileRef.current?.click()}
            disabled={upload.isPending}
          >
            <Upload className="size-4" aria-hidden />
            {upload.isPending ? 'Enviando…' : 'Upload'}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        <div className="h-[400px] overflow-y-auto rounded-lg border border-border bg-muted/30 p-3">
          {isLoading ? (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
              {Array.from({ length: 15 }).map((_, i) => (
                <Skeleton key={i} className="aspect-square w-full rounded-md" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-muted-foreground">
              <ImageIcon className="size-10 opacity-30" />
              <p className="text-sm">
                {search
                  ? 'Nenhuma imagem encontrada para esta busca.'
                  : 'Biblioteca vazia. Faça upload de uma imagem.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
              {items.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleUrl(item.url)}
                  className={cn(
                    'group relative aspect-square overflow-hidden rounded-md border-2 bg-muted transition-all',
                    selectedUrls.includes(item.url)
                      ? 'border-primary ring-2 ring-primary/30'
                      : 'border-transparent hover:border-muted-foreground/30',
                  )}
                  title={item.key.split('/').pop()}
                >
                  <Image
                    src={item.url}
                    alt={item.key}
                    fill
                    sizes="120px"
                    className="object-cover"
                    unoptimized
                  />
                  {selectedUrls.includes(item.url) && (
                    <div className="absolute inset-0 flex items-center justify-center bg-primary/20">
                      <span className="rounded-full bg-primary p-1 text-primary-foreground">
                        <Check className="size-3.5" aria-hidden />
                      </span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-2">
          <p className="text-xs text-muted-foreground">
            {selectedUrls.length > 0
              ? multiSelect
                ? `${selectedUrls.length} ${selectedUrls.length === 1 ? 'imagem selecionada' : 'imagens selecionadas'}`
                : 'Imagem selecionada'
              : 'Clique numa imagem para selecioná-la'}
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={selectedUrls.length === 0}
              onClick={handleConfirm}
            >
              {multiSelect && selectedUrls.length > 1
                ? `Adicionar ${selectedUrls.length} imagens`
                : 'Usar imagem'}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
