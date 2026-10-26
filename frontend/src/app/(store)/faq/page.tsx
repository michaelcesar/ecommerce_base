import { Container } from '@/components/atoms/Container';
import { RichText } from '@/components/molecules/RichText';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { fetchFaqItems } from '@/services/pages.server';

/** FAQ pública renderizada por Server Component (revalida a cada 5 min). */
export default async function FaqPage() {
  const items = await fetchFaqItems();
  const grouped = new Map<string, typeof items>();
  for (const item of items) {
    const key = item.category ?? 'Geral';
    grouped.set(key, [...(grouped.get(key) ?? []), item]);
  }

  return (
    <Container className="py-16 sm:py-24 max-w-3xl">
      <SectionHeader
        eyebrow="Ajuda"
        title="Perguntas frequentes"
        description="Tudo que costumamos responder antes de você precisar perguntar."
      />

      <div className="mt-12 space-y-10">
        {grouped.size === 0 && (
          <p className="text-sm text-muted-foreground">
            Em breve teremos perguntas e respostas por aqui.
          </p>
        )}
        {Array.from(grouped.entries()).map(([category, list]) => (
          <section key={category}>
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground mb-4">
              {category}
            </h2>
            <ul className="space-y-4">
              {list.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-border bg-background p-5"
                >
                  <details>
                    <summary className="cursor-pointer text-sm font-medium">
                      {item.question}
                    </summary>
                    <RichText
                      html={item.answer}
                      className="mt-3 text-sm leading-relaxed text-muted-foreground"
                    />
                  </details>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Container>
  );
}
