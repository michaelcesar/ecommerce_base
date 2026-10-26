import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Eyebrow } from '@/components/atoms/Eyebrow';
import { Reveal } from '@/components/atoms/Reveal';
import { cn } from '@/lib/utils';

/**
 * Propriedades do {@link EditorialBanner}.
 */
interface EditorialBannerProps {
  /** Rótulo curto acima do título. */
  eyebrow: string;
  /** Título do banner. */
  title: string;
  /** Texto de apoio. */
  description: string;
  /** Ação principal (rótulo + href). */
  cta: { label: string; href: string };
  /** URL da imagem do banner. */
  imageUrl: string;
  /** Inverte a ordem (imagem à direita) quando verdadeiro. */
  reverse?: boolean;
}

/**
 * Banner editorial dividido em duas colunas (imagem + texto).
 *
 * Bloco promocional no estilo Hering: metade imagem em proporção retrato,
 * metade conteúdo (eyebrow, título amplo, descrição e CTA) sobre fundo neutro.
 * A imagem revela com zoom no hover e o texto entra escalonado por scroll. A
 * ordem das colunas é invertível via `reverse` para alternar o ritmo da página.
 *
 * @param props - Conteúdo textual, ação, imagem e orientação.
 */
export function EditorialBanner({
  eyebrow,
  title,
  description,
  cta,
  imageUrl,
  reverse = false,
}: EditorialBannerProps) {
  return (
    <section className="overflow-hidden border border-border bg-paper">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        <div
          className={cn(
            'group relative min-h-[52vw] overflow-hidden bg-muted sm:min-h-[420px]',
            reverse ? 'lg:order-2' : 'lg:order-1',
          )}
        >
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-[1.1s] ease-[var(--ease-out-soft)] group-hover:scale-105"
            style={{ backgroundImage: `url(${imageUrl})` }}
          />
        </div>

        <div
          className={cn(
            'flex items-center px-6 py-14 sm:px-12 lg:px-16',
            reverse ? 'lg:order-1' : 'lg:order-2',
          )}
        >
          <Reveal y={28}>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 className="mt-4 max-w-md text-3xl leading-tight sm:text-4xl">
              {title}
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
            <div className="mt-9">
              <Button asChild size="lg" variant="outline">
                <Link href={cta.href}>{cta.label}</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
