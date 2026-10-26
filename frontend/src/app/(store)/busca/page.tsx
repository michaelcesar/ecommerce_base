import Link from 'next/link';

import { Container } from '@/components/atoms/Container';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { ProductGrid } from '@/components/organisms/ProductGrid';
import { Button } from '@/components/ui/button';
import { SearchLogger } from '@/components/atoms/SearchLogger';
import { fetchProducts } from '@/services/products.service';

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

/**
 * Página de resultados de busca de produtos.
 *
 * Server Component: lê `q` da query string e chama `fetchProducts({ search })`.
 * O backend usa `contains` case-insensitive sobre nome e descrição.
 */
export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = '' } = await searchParams;
  const term = q.trim();

  const page = term
    ? await fetchProducts({ search: term, limit: 36 })
    : { items: [], meta: { total: 0 } as never };

  return (
    <Container className="py-16 sm:py-24">
      <SectionHeader
        eyebrow="Busca"
        title={term ? `Resultados para "${term}"` : 'O que você procura?'}
        description={
          term
            ? `${page.items.length} item${page.items.length === 1 ? '' : 's'} encontrado${page.items.length === 1 ? '' : 's'}.`
            : 'Use a lupa no topo para buscar por nome ou descrição.'
        }
      />

      {term ? (
        <SearchLogger term={term} resultCount={page.items.length} />
      ) : null}

      <div className="mt-12">
        {term && page.items.length === 0 ? (
          <div className="rounded-xl border border-border bg-muted/20 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              Não encontramos nada com este termo.
            </p>
            <Button asChild className="mt-5" variant="outline">
              <Link href="/produtos">Voltar ao catálogo</Link>
            </Button>
          </div>
        ) : (
          <ProductGrid products={page.items} />
        )}
      </div>
    </Container>
  );
}
