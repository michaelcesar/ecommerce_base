/**
 * Captura/persistência de UTM da sessão.
 *
 * Lê os parâmetros `utm_*` da URL atual e guarda em `localStorage` com TTL
 * de 30 dias. O carrinho lê a chave ao confirmar o pedido e envia no
 * payload, permitindo relatórios de canal de aquisição.
 */

const STORAGE_KEY = 'app-utm-v1';
const TTL_MS = 30 * 86400 * 1000;

export interface UtmAttribution {
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
  term?: string;
}

interface Stored {
  data: UtmAttribution;
  expiresAt: number;
}

/** Captura UTM da URL atual e persiste. No-op no SSR. */
export function captureUtmFromUrl(): void {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const data: UtmAttribution = {
    source: params.get('utm_source') ?? undefined,
    medium: params.get('utm_medium') ?? undefined,
    campaign: params.get('utm_campaign') ?? undefined,
    content: params.get('utm_content') ?? undefined,
    term: params.get('utm_term') ?? undefined,
  };
  const hasAny = Object.values(data).some(Boolean);
  if (!hasAny) return;
  const payload: Stored = { data, expiresAt: Date.now() + TTL_MS };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* localStorage indisponível (Safari privado, etc.) */
  }
}

/** Lê a UTM atual; expira após 30 dias. */
export function readUtm(): UtmAttribution | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Stored;
    if (parsed.expiresAt < Date.now()) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}
