/**
 * Persistência de tokens de sessão do cliente (vitrine).
 *
 * Usa chaves distintas do admin para que as duas sessões coexistam sem
 * interferência. Estrutura idêntica ao `authStorage` do CMS.
 */
const ACCESS_KEY = 'app.customer.accessToken';
const REFRESH_KEY = 'app.customer.refreshToken';
const USER_KEY = 'app.customer.user';

/** Perfil mínimo do cliente persistido localmente. */
export interface StoredCustomer {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
}

const isBrowser = (): boolean => typeof window !== 'undefined';

export const customerStorage = {
  getAccessToken(): string | null {
    return isBrowser() ? window.localStorage.getItem(ACCESS_KEY) : null;
  },
  getRefreshToken(): string | null {
    return isBrowser() ? window.localStorage.getItem(REFRESH_KEY) : null;
  },
  getUser(): StoredCustomer | null {
    if (!isBrowser()) return null;
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as StoredCustomer;
    } catch {
      return null;
    }
  },
  setSession(tokens: {
    accessToken: string;
    refreshToken: string;
    user: StoredCustomer;
  }): void {
    if (!isBrowser()) return;
    window.localStorage.setItem(ACCESS_KEY, tokens.accessToken);
    window.localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
    window.localStorage.setItem(USER_KEY, JSON.stringify(tokens.user));
  },
  setUser(user: StoredCustomer): void {
    if (!isBrowser()) return;
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear(): void {
    if (!isBrowser()) return;
    window.localStorage.removeItem(ACCESS_KEY);
    window.localStorage.removeItem(REFRESH_KEY);
    window.localStorage.removeItem(USER_KEY);
  },
};
