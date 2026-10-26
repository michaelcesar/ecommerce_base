import DOMPurify from 'isomorphic-dompurify';

/**
 * Sanitiza HTML de conteúdo rico (editor) antes da injeção no DOM.
 *
 * Centraliza a política de sanitização para mitigar XSS armazenado em todos os
 * pontos que renderizam conteúdo produzido pelo CMS.
 *
 * @param html - HTML potencialmente não confiável.
 * @returns HTML seguro para uso com `dangerouslySetInnerHTML`.
 */
export function sanitizeRichText(html: string): string {
  return DOMPurify.sanitize(html);
}

/**
 * Converte HTML de conteúdo rico em texto puro.
 *
 * Usado em contextos que não aceitam marcação (metatags de SEO, JSON-LD,
 * subtítulos e prévias compactas no admin).
 *
 * @param html - HTML de origem.
 * @returns Texto plano com espaços normalizados.
 */
export function richTextToPlainText(html: string): string {
  const text = DOMPurify.sanitize(html, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Indica se o HTML possui texto visível (ignora tags vazias como `<p></p>`).
 *
 * @param html - HTML a inspecionar.
 */
export function richTextHasContent(html?: string): boolean {
  return !!html && richTextToPlainText(html).length > 0;
}
