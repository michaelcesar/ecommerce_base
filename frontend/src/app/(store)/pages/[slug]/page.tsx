import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Container } from '@/components/atoms/Container';
import { RichText } from '@/components/molecules/RichText';
import { fetchPageBySlug } from '@/services/pages.server';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await fetchPageBySlug(slug);
  if (!page) return { title: 'Página não encontrada' };
  return {
    title: page.title,
    openGraph: { title: page.title },
  };
}

/**
 * Renderiza uma página institucional.
 *
 * O conteúdo é HTML produzido pelo editor de texto rico do CMS, sanitizado no
 * servidor antes da injeção para mitigar XSS armazenado. A tipografia segue a
 * classe `app-rich-text`, compartilhada com o editor.
 */
export default async function InstitutionalPageRoute({ params }: Props) {
  const { slug } = await params;
  const page = await fetchPageBySlug(slug);
  if (!page) notFound();

  return (
    <Container className="max-w-3xl py-16 sm:py-24">
      <h1 className="text-3xl font-semibold tracking-tight">{page.title}</h1>
      <RichText html={page.content} className="mt-8" />
    </Container>
  );
}
