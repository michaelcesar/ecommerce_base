'use client';

import { ImageIcon, X } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

import { MediaPickerModal } from '@/components/molecules/MediaPickerModal';
import { cn } from '@/lib/utils';

/** Proporção do quadro de upload/preview. */
export type ImageAspect = 'portrait' | 'landscape' | 'square';

/** Proporção CSS do quadro vazio. */
const FRAME: Record<ImageAspect, string> = {
  portrait: 'aspect-[832/1479] w-44',
  landscape: 'aspect-[8/5] w-64',
  square: 'aspect-square w-56',
};

/** Variante que preenche toda a largura disponível. */
const FRAME_FULL: Record<ImageAspect, string> = {
  portrait: 'aspect-[832/1479] w-full',
  landscape: 'aspect-[8/5] w-full',
  square: 'aspect-square w-full',
};

/** Razão de aspecto para o placeholder de preview. */
const FALLBACK_RATIO: Record<ImageAspect, number> = {
  portrait: 832 / 1479,
  landscape: 8 / 5,
  square: 1,
};

/**
 * Campo de imagem única integrado à biblioteca de mídia.
 *
 * Ao clicar no botão abre o {@link MediaPickerModal}, onde o usuário pode
 * escolher uma imagem já enviada ou fazer upload de uma nova. Quando há valor,
 * exibe o preview com opção de remover (apenas desvincula a URL; não apaga o
 * objeto no storage).
 *
 * @param props.value - URL atual da imagem (ou indefinida).
 * @param props.onChange - Notifica a nova URL (ou `undefined` ao limpar).
 * @param props.aspect - Proporção do quadro (padrão: `landscape`).
 * @param props.fullWidth - Quando `true`, o quadro preenche a largura do contêiner.
 */
export function ImageUploadField({
  value,
  onChange,
  aspect = 'landscape',
  fullWidth = false,
}: {
  value?: string;
  onChange: (url: string | undefined) => void;
  aspect?: ImageAspect;
  fullWidth?: boolean;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [ratio, setRatio] = useState<number | null>(null);

  const frameClass = (fullWidth ? FRAME_FULL : FRAME)[aspect];

  if (value) {
    const previewClass = fullWidth
      ? 'relative w-full overflow-hidden rounded-lg border border-border bg-muted'
      : 'relative h-72 overflow-hidden rounded-lg border border-border bg-muted';
    return (
      <>
        <div
          className={fullWidth ? 'relative w-full' : 'relative inline-block'}
        >
          <button
            type="button"
            className={cn(previewClass, 'cursor-pointer')}
            style={{ aspectRatio: ratio ?? FALLBACK_RATIO[aspect] }}
            onClick={() => setPickerOpen(true)}
            aria-label="Trocar imagem"
          >
            <Image
              src={value}
              alt="Pré-visualização"
              fill
              sizes="320px"
              className="object-contain"
              onLoad={(event) => {
                const { naturalWidth, naturalHeight } = event.currentTarget;
                if (naturalHeight > 0) setRatio(naturalWidth / naturalHeight);
              }}
              unoptimized
            />
          </button>
          <button
            type="button"
            aria-label="Remover imagem"
            onClick={() => onChange(undefined)}
            className="absolute -right-2 -top-2 rounded-full border border-border bg-background p-1 text-foreground shadow-[var(--shadow-md)]"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <MediaPickerModal
          open={pickerOpen}
          onClose={() => setPickerOpen(false)}
          onSelect={onChange}
          currentUrl={value}
        />
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setPickerOpen(true)}
        className={cn(
          frameClass,
          'flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/40 text-muted-foreground transition-colors hover:border-muted-foreground/40 hover:bg-muted/60',
        )}
        aria-label="Selecionar imagem"
      >
        <ImageIcon className="size-6 opacity-50" aria-hidden />
        <span className="text-xs">Selecionar imagem</span>
      </button>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={onChange}
      />
    </>
  );
}
