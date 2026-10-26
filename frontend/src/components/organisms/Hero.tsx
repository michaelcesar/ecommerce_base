'use client';

import { motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Eyebrow } from '@/components/atoms/Eyebrow';
import { Skeleton } from '@/components/ui/skeleton';
import { useTemplate } from '@/contexts/template-context';

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 26 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

/**
 * Seção hero da home — variant `split`.
 *
 * Layout dividido (texto à esquerda, imagem à direita), inspirado no visual
 * editorial Hering: branco, tipografia ampla, entrada escalonada.
 */
function HeroSplit({ backgroundUrl }: { backgroundUrl?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative isolate overflow-hidden bg-background text-foreground">
      <div className="grid min-h-[82vh] grid-cols-1 lg:grid-cols-2">
        <motion.div
          variants={container}
          initial="hidden"
          animate="visible"
          className="order-2 flex flex-col justify-center px-6 py-16 sm:px-10 lg:order-1 lg:px-16 lg:py-24 xl:px-24"
        >
          <motion.div variants={item}>
            <Eyebrow>Nova coleção · Essentials</Eyebrow>
          </motion.div>
          <motion.h1
            variants={item}
            className="mt-6 max-w-xl text-4xl font-semibold leading-[1.05] tracking-[var(--app-tracking-tight)] sm:text-5xl xl:text-6xl"
          >
            O essencial,
            <br />
            elevado ao premium.
          </motion.h1>
          <motion.p
            variants={item}
            className="mt-7 max-w-md text-base leading-relaxed text-muted-foreground"
          >
            Produtos atemporais com atenção aos detalhes e acabamento de alta
            qualidade. Estética minimalista, foco na experiência.
          </motion.p>
          <motion.div variants={item} className="mt-10 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="#destaques">Explorar destaques</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/produtos">Ver categorias</Link>
            </Button>
          </motion.div>
        </motion.div>

        <div className="relative order-1 min-h-[44vh] overflow-hidden bg-muted lg:order-2 lg:min-h-full">
          {backgroundUrl ? (
            <motion.div
              aria-hidden="true"
              initial={reduceMotion ? false : { scale: 1.12 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${backgroundUrl})` }}
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center"
            >
              <span className="font-display text-[18vw] font-bold uppercase tracking-[0.1em] text-foreground/5 lg:text-[10vw]">
                EC
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Seção hero da home — variant `fullscreen`.
 *
 * Imagem que ocupa toda a tela com gradiente escuro. Texto sobreposto na parte
 * inferior esquerda em tipografia bold e maiúscula — alto contraste.
 */
function HeroFullscreen({ backgroundUrl }: { backgroundUrl?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <section
      className="relative isolate overflow-hidden bg-background"
      style={{ minHeight: '90vh' }}
    >
      {backgroundUrl ? (
        <motion.div
          aria-hidden="true"
          initial={reduceMotion ? false : { scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${backgroundUrl})` }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-muted"
        >
          <span className="font-display text-[22vw] font-black uppercase tracking-[0.04em] text-foreground/5">
            EC
          </span>
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="absolute bottom-0 left-0 right-0 p-8 text-white md:p-16 md:pb-20"
      >
        <motion.p
          variants={item}
          className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-white/55"
        >
          Nova coleção · 2026
        </motion.p>
        <motion.h1
          variants={item}
          className="max-w-3xl text-5xl font-black uppercase leading-[0.95] tracking-[-0.02em] sm:text-7xl xl:text-8xl"
        >
          LOJA
          <br />
          ONLINE
        </motion.h1>
        <motion.div variants={item} className="mt-8 flex flex-wrap gap-4">
          <Button
            asChild
            size="lg"
            className="border border-white bg-white text-black hover:bg-white/90"
          >
            <Link href="#destaques">Explorar</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="ghost"
            className="border border-white/40 text-white hover:border-white hover:bg-white/10"
          >
            <Link href="/produtos">Ver categorias</Link>
          </Button>
        </motion.div>
      </motion.div>
    </section>
  );
}

/**
 * Seção hero da home — variant `centered`.
 *
 * Texto centralizado com linhas decorativas e imagem de fundo desfocada em
 * baixa opacidade — estética luxo editorial Sand.
 */
function HeroCentered({ backgroundUrl }: { backgroundUrl?: string }) {
  return (
    <section
      className="relative isolate flex overflow-hidden bg-background text-foreground"
      style={{
        minHeight: '80vh',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {backgroundUrl && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-15"
          style={{ backgroundImage: `url(${backgroundUrl})` }}
        />
      )}
      <div className="absolute inset-0 bg-background/40" aria-hidden="true" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="relative z-10 mx-auto max-w-2xl px-6 text-center"
      >
        <motion.div
          variants={item}
          className="mb-10 flex items-center justify-center gap-5"
        >
          <span className="h-px w-14 bg-border" aria-hidden="true" />
          <Eyebrow>Nova coleção · Essentials</Eyebrow>
          <span className="h-px w-14 bg-border" aria-hidden="true" />
        </motion.div>

        <motion.h1
          variants={item}
          className="text-5xl font-light leading-tight tracking-[-0.025em] sm:text-6xl xl:text-7xl"
        >
          O essencial,
          <br />
          <em className="not-italic font-semibold">elevado ao premium.</em>
        </motion.h1>

        <motion.p
          variants={item}
          className="mx-auto mt-8 max-w-md text-base leading-relaxed text-muted-foreground"
        >
          Produtos atemporais com atenção aos detalhes e acabamento de alta
          qualidade.
        </motion.p>

        <motion.div
          variants={item}
          className="mt-10 flex flex-wrap justify-center gap-4"
        >
          <Button asChild size="lg">
            <Link href="#destaques">Explorar destaques</Link>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <Link href="/produtos">Ver categorias →</Link>
          </Button>
        </motion.div>

        <motion.div
          variants={item}
          className="mt-12 flex items-center justify-center gap-5"
        >
          <span className="h-px w-14 bg-border" aria-hidden="true" />
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            E-commerce · Est. 2024
          </span>
          <span className="h-px w-14 bg-border" aria-hidden="true" />
        </motion.div>
      </motion.div>
    </section>
  );
}

/**
 * Seção hero da home.
 *
 * Delega para a variante definida pelo template ativo (`split`, `fullscreen`
 * ou `centered`). O template é lido do {@link TemplateContext}.
 *
 * @param props.backgroundUrl - URL da imagem de fundo/destaque.
 */
export function Hero({ backgroundUrl }: { backgroundUrl?: string }) {
  const { layout } = useTemplate();

  if (layout.hero === 'fullscreen')
    return <HeroFullscreen backgroundUrl={backgroundUrl} />;
  if (layout.hero === 'centered')
    return <HeroCentered backgroundUrl={backgroundUrl} />;
  return <HeroSplit backgroundUrl={backgroundUrl} />;
}

/**
 * Skeleton fiel do {@link Hero}.
 *
 * Usa o layout dividido (padrão) — a altura e a proporção são as mesmas do
 * `HeroSplit`, evitando CLS independentemente do template.
 */
export function HeroSkeleton() {
  return (
    <section className="relative isolate overflow-hidden bg-background">
      <div className="grid min-h-[82vh] grid-cols-1 lg:grid-cols-2">
        <div className="order-2 flex flex-col justify-center px-6 py-16 sm:px-10 lg:order-1 lg:px-16 lg:py-24 xl:px-24">
          <Skeleton className="h-3 w-44" />
          <div className="mt-6 space-y-3">
            <Skeleton className="h-10 w-72 sm:h-12 xl:h-14" />
            <Skeleton className="h-10 w-60 sm:h-12 xl:h-14" />
          </div>
          <div className="mt-7 space-y-2">
            <Skeleton className="h-4 w-full max-w-md" />
            <Skeleton className="h-4 w-4/5 max-w-md" />
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Skeleton className="h-12 w-48" />
            <Skeleton className="h-12 w-40" />
          </div>
        </div>
        <div className="order-1 min-h-[44vh] lg:order-2 lg:min-h-full">
          <Skeleton className="h-full min-h-[44vh] w-full rounded-none lg:min-h-full" />
        </div>
      </div>
    </section>
  );
}
