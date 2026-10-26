'use client';

import { ArrowDown, ArrowUp, Images, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

import { MediaPickerModal } from '@/components/molecules/MediaPickerModal';
import { Dropzone } from '@/components/molecules/Dropzone';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  useAddProductImagesByUrl,
  useRemoveProductImage,
  useReorderProductImages,
  useUploadProductImages,
} from '@/hooks/useAdminProducts';
import type { Product, ProductImage } from '@/types/catalog';

/**
 * Gerenciador da galeria de imagens de um produto.
 *
 * Permite enviar novas imagens (arrastar-e-soltar), removê-las e reordená-las
 * por botões (move acima/abaixo), recalculando as posições e persistindo-as em
 * lote. A primeira imagem funciona como capa. As alterações são refletidas via
 * invalidação de cache do produto.
 *
 * @param props.product - Produto cuja galeria será gerenciada.
 */
export function GalleryManager({ product }: { product: Product }) {
  const upload = useUploadProductImages();
  const addByUrl = useAddProductImagesByUrl();
  const removeImage = useRemoveProductImage();
  const reorder = useReorderProductImages();
  const [pickerOpen, setPickerOpen] = useState(false);

  const images = product.images;

  const handleUpload = (files: File[]) => {
    upload.mutate({ id: product.id, files });
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;

    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];

    reorder.mutate({
      id: product.id,
      images: next.map((image, position) => ({ id: image.id, position })),
    });
  };

  const handleRemove = (image: ProductImage) => {
    removeImage.mutate({ id: product.id, imageId: image.id });
  };

  return (
    <Card className="space-y-5 p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg">Galeria</h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={addByUrl.isPending}
          onClick={() => setPickerOpen(true)}
        >
          <Images className="size-4" aria-hidden />
          Selecionar da biblioteca
        </Button>
      </div>

      <Dropzone
        onFiles={handleUpload}
        disabled={upload.isPending}
        hint={
          upload.isPending ? 'Enviando…' : 'Arraste várias imagens de uma vez'
        }
      />

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        multiSelect
        onSelectMany={(urls) => {
          addByUrl.mutate({ id: product.id, urls });
          setPickerOpen(false);
        }}
      />

      {images.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhuma imagem ainda.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image, index) => (
            <div
              key={image.id}
              className="overflow-hidden rounded-lg border border-border"
            >
              <div className="relative aspect-[3/4] bg-muted">
                <Image
                  src={image.url}
                  alt={image.alt ?? product.name}
                  fill
                  sizes="200px"
                  className="object-cover"
                />
                {index === 0 ? (
                  <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-xs font-medium">
                    Capa
                  </span>
                ) : null}
              </div>
              <div className="flex items-center justify-between p-2">
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label="Mover para a esquerda"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    className="rounded p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                  >
                    <ArrowUp className="size-4 -rotate-90" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Mover para a direita"
                    onClick={() => move(index, 1)}
                    disabled={index === images.length - 1}
                    className="rounded p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                  >
                    <ArrowDown
                      className="size-4 -rotate-90"
                      aria-hidden="true"
                    />
                  </button>
                </div>
                <button
                  type="button"
                  aria-label="Remover imagem"
                  onClick={() => handleRemove(image)}
                  className="rounded p-1 text-muted-foreground hover:text-foreground"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
