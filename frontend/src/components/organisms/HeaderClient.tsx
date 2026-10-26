'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Heart, Menu, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { AccountButton } from '@/components/atoms/AccountButton';
import { CartButton } from '@/components/atoms/CartButton';
import { Container } from '@/components/atoms/Container';
import { Logo } from '@/components/atoms/Logo';
import { HeaderSearch } from '@/components/molecules/HeaderSearch';
import { useTemplate } from '@/contexts/template-context';
import { cn } from '@/lib/utils';
import type { NavItemPublic } from '@/types/admin';

/**
 * Parte interativa do Header — recebe a árvore de navegação como prop e
 * gerencia o estado do mega menu e do menu mobile.
 *
 * @param props.nav - Itens de menu vindos do servidor (SSR/ISR).
 */
export function HeaderClient({ nav }: { nav: NavItemPublic[] }) {
  const { layout } = useTemplate();
  const variant = layout.header;

  const [activeItem, setActiveItem] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [headerBottom, setHeaderBottom] = useState(0);
  const headerRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeMega = nav.find((n) => n.id === activeItem);
  const hasMega = Boolean(
    activeMega?.children?.length || activeMega?.featuredCollections?.length,
  );

  useEffect(() => {
    const update = () => {
      if (headerRef.current) {
        setHeaderBottom(headerRef.current.getBoundingClientRect().bottom);
      }
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const openMega = (id: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveItem(id);
  };

  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setActiveItem(null), 200);
  };

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  const closeMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveItem(null);
  };

  return (
    <>
      <header
        ref={headerRef}
        className={cn(
          'sticky top-0 z-50 border-b border-border',
          variant === 'minimal' && 'bg-background/95 backdrop-blur-md',
          variant === 'bold' && 'bg-background',
          variant === 'elegant' && 'bg-background/98 backdrop-blur-sm',
        )}
        onMouseLeave={scheduleClose}
      >
        <Container
          className={cn(
            'flex items-center justify-between gap-6',
            variant === 'minimal' && 'h-16',
            variant === 'bold' && 'h-14',
            variant === 'elegant' && 'h-12',
          )}
        >
          <Logo />

          <nav aria-label="Navegação principal" className="hidden md:flex">
            <ul className="flex items-center">
              {nav.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className={cn(
                      'group relative flex items-center transition-colors duration-300',
                      variant === 'minimal' &&
                        'px-3.5 py-5 text-[11px] font-medium uppercase tracking-[0.12em]',
                      variant === 'bold' &&
                        'px-4 py-4 text-[11px] font-bold uppercase tracking-[0.18em]',
                      variant === 'elegant' &&
                        'px-4 py-3.5 text-[10px] font-normal tracking-[0.2em]',
                      activeItem === item.id
                        ? 'text-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                    onMouseEnter={() => openMega(item.id)}
                    onClick={closeMega}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute origin-left bg-foreground transition-transform duration-300 ease-[var(--ease-premium)] group-hover:scale-x-100',
                        variant === 'bold'
                          ? 'inset-x-4 bottom-0 h-[2px]'
                          : 'inset-x-3.5 bottom-3.5 h-px',
                        activeItem === item.id ? 'scale-x-100' : 'scale-x-0',
                      )}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <HeaderSearch />
            <Link
              href="/favoritos"
              aria-label="Favoritos"
              className="rounded-full p-1.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <Heart className="size-4" aria-hidden />
            </Link>
            <AccountButton />
            <CartButton />
            <button
              type="button"
              aria-label="Abrir menu"
              className="rounded-full p-1.5 text-muted-foreground transition-colors hover:text-foreground md:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="size-5" aria-hidden />
            </button>
          </div>
        </Container>

        <AnimatePresence>
          {hasMega && activeMega && (
            <motion.div
              key={activeItem}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-0 right-0 top-full z-40 border-b border-border bg-background shadow-2xl"
              onMouseEnter={cancelClose}
              onMouseLeave={scheduleClose}
            >
              <Container className="py-8 pb-10">
                <div className="flex gap-16">
                  <div className="flex flex-1 flex-col">
                    <ul className="flex flex-wrap gap-x-12 gap-y-2">
                      {activeMega.children.map((child) => (
                        <li key={child.id}>
                          <Link
                            href={child.href}
                            className="block text-[13px] text-foreground transition-colors hover:text-muted-foreground"
                            onClick={closeMega}
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-8 border-t border-border pt-5">
                      <Link
                        href={activeMega.href}
                        className="text-[11px] font-semibold uppercase tracking-widest text-foreground underline underline-offset-4 transition-opacity hover:opacity-60"
                        onClick={closeMega}
                      >
                        Ver tudo →
                      </Link>
                    </div>
                  </div>

                  {activeMega.featuredCollections.length > 0 && (
                    <div className="w-px self-stretch bg-border/60" />
                  )}

                  {activeMega.featuredCollections.length > 0 && (
                    <div className="flex shrink-0 gap-3">
                      {activeMega.featuredCollections.map((col) => (
                        <Link
                          key={col.id}
                          href={col.href}
                          className="group w-44"
                          onClick={closeMega}
                        >
                          <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                            {col.bannerUrl ? (
                              <Image
                                src={col.bannerUrl}
                                alt={col.name}
                                fill
                                sizes="176px"
                                className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <span className="text-xs text-muted-foreground">
                                  {col.name}
                                </span>
                              </div>
                            )}
                          </div>
                          <p className="mt-2 text-[12px] font-semibold leading-snug transition-opacity duration-300 group-hover:opacity-60">
                            {col.name}
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </Container>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {hasMega && (
          <motion.div
            key="mega-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-0 bottom-0 z-30 bg-black/25"
            style={{ top: headerBottom }}
            onClick={closeMega}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="mob-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40 md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              key="mob-panel"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{
                type: 'tween',
                duration: 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="fixed right-0 top-0 z-50 flex h-full w-72 flex-col bg-background shadow-2xl md:hidden"
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <Logo />
                <button
                  type="button"
                  aria-label="Fechar"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full p-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-5" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto">
                {nav.map((item) => (
                  <div
                    key={item.id}
                    className="border-b border-border/40 last:border-0"
                  >
                    {item.children.length > 0 ? (
                      <>
                        <button
                          type="button"
                          className="flex w-full items-center justify-between px-5 py-3.5 text-left text-[13px] font-medium"
                          onClick={() =>
                            setMobileExpanded(
                              mobileExpanded === item.id ? null : item.id,
                            )
                          }
                        >
                          {item.label}
                          <ChevronDown
                            className={cn(
                              'size-4 text-muted-foreground transition-transform duration-200',
                              mobileExpanded === item.id && 'rotate-180',
                            )}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {mobileExpanded === item.id && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden bg-muted/30"
                            >
                              <div className="px-5 pb-5 pt-1">
                                <ul className="mt-4 space-y-1.5">
                                  {item.children.map((child) => (
                                    <li key={child.id}>
                                      <Link
                                        href={child.href}
                                        className="block text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                                        onClick={() => {
                                          setMobileOpen(false);
                                          setMobileExpanded(null);
                                        }}
                                      >
                                        {child.label}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                                <Link
                                  href={item.href}
                                  className="mt-4 block text-[11px] font-semibold uppercase tracking-widest text-foreground underline underline-offset-4"
                                  onClick={() => {
                                    setMobileOpen(false);
                                    setMobileExpanded(null);
                                  }}
                                >
                                  Ver tudo →
                                </Link>

                                {item.featuredCollections.length > 0 && (
                                  <div className="mt-5">
                                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                                      Destaques
                                    </p>
                                    <div className="flex gap-2 overflow-x-auto pb-1">
                                      {item.featuredCollections.map((col) => (
                                        <Link
                                          key={col.id}
                                          href={col.href}
                                          className="group w-24 shrink-0"
                                          onClick={() => {
                                            setMobileOpen(false);
                                            setMobileExpanded(null);
                                          }}
                                        >
                                          <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                                            {col.bannerUrl ? (
                                              <Image
                                                src={col.bannerUrl}
                                                alt={col.name}
                                                fill
                                                sizes="96px"
                                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                                              />
                                            ) : (
                                              <div className="flex h-full items-center justify-center">
                                                <span className="text-[10px] text-muted-foreground">
                                                  {col.name}
                                                </span>
                                              </div>
                                            )}
                                          </div>
                                          <p className="mt-1.5 text-[11px] font-medium leading-snug">
                                            {col.name}
                                          </p>
                                        </Link>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <Link
                        href={item.href}
                        className="block px-5 py-3.5 text-[13px] font-medium"
                        onClick={() => setMobileOpen(false)}
                      >
                        {item.label}
                      </Link>
                    )}
                  </div>
                ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
