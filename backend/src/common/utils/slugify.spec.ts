import { slugify } from './slugify';

/**
 * Suíte de testes do utilitário {@link slugify}.
 *
 * Cobre os três comportamentos centrais: normalização de acentuação,
 * substituição de separadores e poda de hifens nas extremidades.
 */
describe('slugify', () => {
  it('remove acentuação e troca espaços por hífen', () => {
    expect(slugify('Produto Exemplo')).toBe('produto-exemplo');
    expect(slugify('Item Grande Ação')).toBe('item-grande-acao');
  });

  it('colapsa separadores e remove hifens das pontas', () => {
    expect(slugify('  --Olá   Mundo--  ')).toBe('ola-mundo');
  });

  it('descarta caracteres especiais', () => {
    expect(slugify('Produto #1 / Exemplo!')).toBe('produto-1-exemplo');
  });
});
