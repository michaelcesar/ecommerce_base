'use client';

import { UploadCloud } from 'lucide-react';
import { useRef, useState, type DragEvent, type KeyboardEvent } from 'react';

import { cn } from '@/lib/utils';

/**
 * Área de upload com suporte a arrastar-e-soltar e seleção por clique.
 *
 * Acessível via teclado (Enter/Espaço acionam o seletor), reflete o estado de
 * arraste e delega os arquivos escolhidos ao consumidor. Não realiza o upload:
 * apenas coleta os `File` e os entrega via `onFiles`, mantendo a
 * responsabilidade de envio na camada de dados.
 *
 * @param props.onFiles - Recebe os arquivos selecionados/soltos.
 * @param props.accept - Tipos MIME aceitos (padrão: imagens).
 * @param props.multiple - Permite múltiplos arquivos.
 * @param props.disabled - Desabilita a interação (ex.: durante o envio).
 * @param props.hint - Texto auxiliar exibido na área.
 * @param props.className - Classes adicionais (ex.: definir proporção/altura).
 */
export function Dropzone({
  onFiles,
  accept = 'image/*',
  multiple = true,
  disabled = false,
  hint,
  className,
}: {
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  hint?: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const emit = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    onFiles(Array.from(list));
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    emit(event.dataTransfer.files);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if ((event.key === 'Enter' || event.key === ' ') && !disabled) {
      event.preventDefault();
      inputRef.current?.click();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-disabled={disabled}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={handleKeyDown}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-10 text-center transition-colors',
        dragging
          ? 'border-foreground bg-muted'
          : 'border-border hover:border-foreground/50',
        disabled && 'pointer-events-none opacity-50',
        className,
      )}
    >
      <UploadCloud
        className="size-7 text-muted-foreground"
        aria-hidden="true"
      />
      <p className="text-sm font-medium">
        Arraste imagens ou clique para selecionar
      </p>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(event) => {
          emit(event.target.files);
          event.target.value = '';
        }}
      />
    </div>
  );
}
