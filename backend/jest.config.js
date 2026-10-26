/**
 * Configuração do Jest para os testes de unidade da API.
 *
 * Usa `ts-jest` para transpilar TypeScript em memória, com `src` como raiz e o
 * padrão `*.spec.ts` para localizar as suítes co-localizadas ao código.
 */
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
};
