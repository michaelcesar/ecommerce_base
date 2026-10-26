'use client';

import { Container } from '@/components/atoms/Container';
import { Eyebrow } from '@/components/atoms/Eyebrow';
import { Reveal } from '@/components/atoms/Reveal';
import { NewsletterSignup } from '@/components/molecules/NewsletterSignup';
import { useTemplate } from '@/contexts/template-context';

/**
 * Seção de captura de e-mail — template-aware.
 *
 * | Template  | Visual                                                    |
 * |-----------|-----------------------------------------------------------|
 * | essencial | Centrado, tipografia equilibrada, fundo branco            |
 * | urban     | Alinhado à esquerda, fundo preto, "FIQUE POR DENTRO"      |
 * | sand      | Centrado, fundo paper, headline grande e leve, caloroso   |
 */
export function Newsletter() {
  const { id } = useTemplate();

  if (id === 'urban') {
    return (
      <section className="border-t border-[#2e2e2e] bg-[#0d0d0d] text-[#f0f0f0]">
        <div className="px-6 py-20 md:px-12 lg:px-16">
          <div className="max-w-2xl">
            <p className="mb-4 text-[9px] font-semibold uppercase tracking-[0.28em] text-[#888]">
              Newsletter
            </p>
            <h2 className="text-4xl font-black uppercase leading-none tracking-[-0.02em] sm:text-5xl lg:text-6xl">
              FIQUE
              <br />
              POR DENTRO.
            </h2>
            <p className="mt-5 text-sm text-[#888]">
              Novidades exclusivas. Ofertas limitadas. Sem spam — só o que
              importa.
            </p>
            <NewsletterSignup
              source="home-newsletter"
              className="mt-8 w-full max-w-lg"
            />
          </div>
        </div>
      </section>
    );
  }

  if (id === 'sand') {
    return (
      <section className="border-t border-border bg-paper">
        <Container className="py-24 sm:py-32">
          <Reveal className="mx-auto max-w-2xl text-center">
            <div className="flex items-center justify-center gap-5 text-muted-foreground">
              <span className="h-px w-10 bg-border" aria-hidden="true" />
              <span className="text-[9px] font-semibold uppercase tracking-[0.24em]">
                Newsletter
              </span>
              <span className="h-px w-10 bg-border" aria-hidden="true" />
            </div>
            <h2 className="mt-8 text-4xl font-light leading-tight tracking-[-0.02em] sm:text-5xl lg:text-6xl">
              Receba antes
              <br />
              <em className="not-italic font-semibold">de todo mundo.</em>
            </h2>
            <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-muted-foreground">
              Lançamentos, edições limitadas e curadoria sazonal. Apenas o que
              vale a sua atenção.
            </p>
            <NewsletterSignup
              source="home-newsletter"
              className="mx-auto mt-10 w-full max-w-2xl"
            />
          </Reveal>
        </Container>
      </section>
    );
  }

  return (
    <section className="border-t border-border">
      <Container className="py-20 sm:py-28">
        <Reveal className="mx-auto max-w-xl text-center">
          <Eyebrow>Newsletter</Eyebrow>
          <h2 className="mt-4 text-3xl sm:text-4xl">Entre para a lista</h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            Receba lançamentos, edições limitadas e ofertas exclusivas antes de
            todo mundo. Sem spam.
          </p>
          <NewsletterSignup
            source="home-newsletter"
            className="mx-auto mt-10 w-full max-w-2xl"
          />
        </Reveal>
      </Container>
    </section>
  );
}
