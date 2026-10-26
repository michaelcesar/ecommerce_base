'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

import { Reveal } from '@/components/atoms/Reveal';

/**
 * Seção editorial de manifesto da marca — exclusiva do template Sand.
 *
 * Bloco de luxo discreto: texto centrado, headline em fonte leve, separadores
 * decorativos finos e um link sutil. Sem imagens — comunica através da
 * tipografia e do espaço.
 *
 * @param props.headline - Frase principal (default: brand statement padrão).
 * @param props.body - Parágrafo de apoio.
 * @param props.ctaLabel - Texto do link (default: "Nossa história").
 * @param props.ctaHref - Destino do link (default: /paginas/sobre).
 */
export function BrandStatement({
  headline = 'Feito para durar.\nPensado para você.',
  body = 'Peças atemporais com modelagem precisa e tecidos de alta gramatura. Não seguimos tendências — criamos presença.',
  ctaLabel = 'Nossa história',
  ctaHref = '/paginas/sobre',
}: {
  headline?: string;
  body?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  const lines = headline.split('\n');

  return (
    <section className="bg-paper">
      <div className="mx-auto max-w-3xl px-6 py-24 text-center sm:py-32">
        <Reveal>
          <div className="flex items-center justify-center gap-6 text-muted-foreground">
            <span className="h-px w-12 bg-border" aria-hidden="true" />
            <span className="text-[9px] font-semibold uppercase tracking-[0.24em]">
              E-commerce
            </span>
            <span className="h-px w-12 bg-border" aria-hidden="true" />
          </div>

          <h2 className="mt-10 text-4xl font-light leading-snug tracking-[-0.02em] text-foreground sm:text-5xl lg:text-6xl">
            {lines.map((line, i) => (
              <span key={i}>
                {i === lines.length - 1 ? (
                  <em className="not-italic font-semibold">{line}</em>
                ) : (
                  line
                )}
                {i < lines.length - 1 && <br />}
              </span>
            ))}
          </h2>

          <p className="mx-auto mt-8 max-w-lg text-base leading-relaxed text-muted-foreground">
            {body}
          </p>

          <div className="mt-10 flex items-center justify-center gap-6">
            <span className="h-px w-8 bg-border" aria-hidden="true" />
            <Link
              href={ctaHref}
              className="text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground underline underline-offset-4 transition-opacity hover:opacity-60"
            >
              {ctaLabel}
            </Link>
            <span className="h-px w-8 bg-border" aria-hidden="true" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
