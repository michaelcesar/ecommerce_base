'use client';

import { motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';

import { ProductCard } from '@/components/molecules/ProductCard';
import type { Product } from '@/types/catalog';

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

/**
 * Seção de lançamentos — exclusiva do template Contraste.
 *
 * Fundo preto total, tipografia black/uppercase em escala editorial. Exibe até
 * quatro produtos em grade compacta abaixo do headline. O link "Ver tudo"
 * finaliza a seção com um strip de contraste.
 *
 * @param props.products - Até 4 produtos a exibir (mais novos primeiro).
 * @param props.season - Label da temporada (ex.: "Verão 2026").
 */
export function DropSection({
  products,
  season = 'Verão 2026',
}: {
  products: Product[];
  season?: string;
}) {
  const reduceMotion = useReducedMotion();
  const displayed = products.slice(0, 4);

  return (
    <section className="bg-[#0d0d0d] text-[#f0f0f0]">
      <div className="border-b border-[#2e2e2e] px-6 py-14 md:px-12 md:py-20 lg:px-16">
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-10% 0px' }}
        >
          <motion.p
            variants={reduceMotion ? undefined : fadeUp}
            className="mb-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#888]"
          >
            {season}
          </motion.p>

          <motion.div
            variants={reduceMotion ? undefined : fadeUp}
            className="flex flex-col gap-0 md:flex-row md:items-end md:justify-between"
          >
            <h2 className="text-[clamp(3rem,10vw,8rem)] font-black uppercase leading-[0.88] tracking-[-0.025em]">
              NOVOS
              <br />
              PRODUTOS
            </h2>
            <Link
              href="/produtos?sort=newest"
              className="mt-6 shrink-0 self-start border border-[#404040] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f0f0f0] transition-colors hover:border-[#f0f0f0] md:self-end"
            >
              Ver tudo →
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {displayed.length > 0 && (
        <div className="grid grid-cols-2 border-b border-[#2e2e2e] lg:grid-cols-4">
          {displayed.map((product, i) => (
            <div
              key={product.id}
              className="border-r border-[#2e2e2e] last:border-r-0 [&:nth-child(2)]:border-r-0 lg:[&:nth-child(2)]:border-r lg:[&:nth-child(4)]:border-r-0"
            >
              <ProductCard product={product} index={i} />
            </div>
          ))}
        </div>
      )}

      <Link
        href="/produtos"
        className="flex items-center justify-center gap-4 border-b border-[#2e2e2e] bg-[#f0f0f0] py-5 text-[11px] font-black uppercase tracking-[0.28em] text-[#0d0d0d] transition-colors hover:bg-white"
      >
        VER TUDO
        <span className="text-base font-black">→</span>
      </Link>
    </section>
  );
}
