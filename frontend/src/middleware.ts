import { NextResponse, type NextRequest } from 'next/server';

/**
 * Middleware do Next.js — sem transformações por ora.
 *
 * Mantido para facilitar adição futura de lógica de rotas (ex.: proteção de
 * autenticação em SSR, redirecionamentos canônicos).
 */
export function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico).*)'],
};
