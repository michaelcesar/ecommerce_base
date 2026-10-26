'use client';

import { useEffect } from 'react';

import { captureUtmFromUrl } from '@/lib/utm';

/**
 * Captura UTM da URL no mount. Posicionado no layout raiz para rodar em
 * qualquer rota. Não renderiza nada.
 */
export function UtmCapture() {
  useEffect(() => {
    captureUtmFromUrl();
  }, []);
  return null;
}
