import { cn } from '@/lib/utils';

/**
 * Deriva as iniciais (até 2 letras) de um nome para o fallback do avatar.
 *
 * @param name - Nome completo.
 * @returns Iniciais em caixa alta (ex.: "Maria Lopes" → "ML").
 */
function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return (first + last).toUpperCase();
}

/**
 * Avatar circular do usuário.
 *
 * Exibe a foto de perfil quando há `src`; caso contrário, um círculo sólido com
 * as iniciais do nome. Usa `<img>` cru (não `next/image`) por servir URLs do
 * MinIO sem necessidade de configurar `remotePatterns`.
 *
 * @param props.src - URL da foto; nulo/ausente cai no fallback de iniciais.
 * @param props.name - Nome usado para iniciais e texto alternativo.
 * @param props.className - Classes extras (tamanho via `size-*`).
 */
export function Avatar({
  src,
  name,
  className,
}: {
  src?: string | null;
  name: string;
  className?: string;
}) {
  const base = 'shrink-0 overflow-hidden rounded-full';
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn(base, 'object-cover', className)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        base,
        'flex items-center justify-center bg-foreground text-background',
        className,
      )}
    >
      <span className="text-xs font-bold leading-none">{initialsOf(name)}</span>
    </span>
  );
}
