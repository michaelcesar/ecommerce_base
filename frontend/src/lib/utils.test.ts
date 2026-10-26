import { describe, expect, it } from 'vitest';

import { cn, formatBytes, formatCurrency } from './utils';

/**
 * Suíte de testes dos utilitários de formatação e composição de classes.
 */
describe('utils', () => {
  it('cn resolve conflitos de utilitários do Tailwind', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
    expect(cn('text-sm', false, 'font-medium')).toBe('text-sm font-medium');
  });

  it('formatCurrency formata em Real brasileiro', () => {
    expect(formatCurrency(199.9)).toContain('199,90');
  });

  it('formatBytes converte para a unidade legível adequada', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1536)).toBe('1.5 KB');
  });
});
