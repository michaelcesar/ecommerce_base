import { sanitizeRichText } from '@/lib/rich-text';
import { cn } from '@/lib/utils';

interface RichTextProps {
  /** HTML de conteúdo rico (será sanitizado antes da injeção). */
  html: string;
  /** Classes adicionais aplicadas ao contêiner. */
  className?: string;
}

/**
 * Renderiza HTML de conteúdo rico de forma segura.
 *
 * Sanitiza o HTML e aplica a tipografia `app-rich-text`, garantindo paridade
 * visual com o editor do CMS. Seguro em Server e Client Components.
 *
 * @param props.html - HTML a renderizar.
 * @param props.className - Classes adicionais do contêiner.
 */
export function RichText({ html, className }: RichTextProps) {
  return (
    <div
      className={cn('app-rich-text', className)}
      dangerouslySetInnerHTML={{ __html: sanitizeRichText(html) }}
    />
  );
}
