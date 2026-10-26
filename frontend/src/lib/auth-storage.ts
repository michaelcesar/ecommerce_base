/**
 * Persistência de tokens de sessão no cliente.
 *
 * Centraliza o acesso ao `localStorage`, protegendo contra execução no servidor
 * (onde `window` não existe). Mantém o par de tokens emitido pela API.
 */
const ACCESS_TOKEN_KEY = 'app.accessToken';
const REFRESH_TOKEN_KEY = 'app.refreshToken';

/** Indica se o código está rodando no navegador. */
const isBrowser = (): boolean => typeof window !== 'undefined';

export const authStorage = {
  /** Recupera o access token atual, ou `null`. */
  getAccessToken(): string | null {
    return isBrowser() ? window.localStorage.getItem(ACCESS_TOKEN_KEY) : null;
  },

  /** Recupera o refresh token atual, ou `null`. */
  getRefreshToken(): string | null {
    return isBrowser() ? window.localStorage.getItem(REFRESH_TOKEN_KEY) : null;
  },

  /**
   * Persiste o par de tokens da sessão.
   *
   * @param tokens - Access e refresh tokens emitidos pela API.
   */
  setTokens(tokens: { accessToken: string; refreshToken: string }): void {
    if (!isBrowser()) return;
    window.localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
    window.localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  },

  /** Remove os tokens, encerrando a sessão local. */
  clear(): void {
    if (!isBrowser()) return;
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};
