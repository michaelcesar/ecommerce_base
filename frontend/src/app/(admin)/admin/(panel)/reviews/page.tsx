'use client';

import { Check, Star, Trash2, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { useConfirm } from '@/components/molecules/ConfirmDialog';
import { EmptyState } from '@/components/molecules/EmptyState';
import { TablePagination } from '@/components/molecules/TablePagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  useAdminReviews,
  useDeleteReview,
  useModerateReview,
} from '@/hooks/useAdminReviews';
import { cn } from '@/lib/utils';
import type { ReviewStatus } from '@/types/admin';

const STATUS_LABEL: Record<ReviewStatus, string> = {
  PENDING: 'Pendentes',
  APPROVED: 'Aprovadas',
  REJECTED: 'Rejeitadas',
};

const PAGE_SIZE = 20;

/** Skeleton para card de avaliação. Reproduz a estrutura de ReviewCard. */
function ReviewCardSkeleton() {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-32" />
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="size-3.5 rounded-full" />
                ))}
              </div>
            </div>
            <Skeleton className="mt-1 h-3 w-48" />
            <div className="mt-3 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </div>
          <Skeleton className="h-6 w-20 rounded-full shrink-0" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Skeleton className="h-9 w-20 rounded-md" />
          <Skeleton className="h-9 w-20 rounded-md" />
          <Skeleton className="h-9 w-20 rounded-md" />
        </div>
      </CardContent>
    </Card>
  );
}

/** Moderação de avaliações de produto. */
export default function ReviewsPage() {
  const [status, setStatus] = useState<ReviewStatus>('PENDING');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAdminReviews(
    { page, limit: PAGE_SIZE },
    status,
  );
  const moderate = useModerateReview();
  const remove = useDeleteReview();
  const confirm = useConfirm();

  const handleDelete = async (id: string) => {
    const ok = await confirm({
      title: 'Remover avaliação?',
      description: 'A avaliação será apagada permanentemente.',
      confirmLabel: 'Remover',
    });
    if (ok) remove.mutate(id);
  };

  const reviews = data?.items ?? [];
  const meta = data?.meta;

  return (
    <div>
      <AdminPageHeader
        title="Avaliações"
        description="Aprove, rejeite ou remova avaliações de produtos enviadas pelos clientes."
      />

      <Tabs
        value={status}
        onValueChange={(v) => {
          setStatus(v as ReviewStatus);
          setPage(1);
        }}
        className="mb-6"
      >
        <TabsList>
          {(['PENDING', 'APPROVED', 'REJECTED'] as ReviewStatus[]).map((s) => (
            <TabsTrigger key={s} value={s}>
              {STATUS_LABEL[s]}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isLoading ? (
        <ul className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <li key={i}>
              <ReviewCardSkeleton />
            </li>
          ))}
        </ul>
      ) : reviews.length === 0 && !isLoading ? (
        <EmptyState
          title="Nada por aqui"
          description={
            status === 'PENDING'
              ? 'Sem avaliações aguardando moderação.'
              : `Sem avaliações em "${STATUS_LABEL[status].toLowerCase()}".`
          }
        />
      ) : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li key={r.id}>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{r.authorName}</p>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={cn(
                                'size-3.5',
                                i < r.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-muted-foreground/30',
                              )}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {r.product ? (
                          <Link
                            href={`/produtos/${r.product.slug}`}
                            target="_blank"
                            className="hover:underline"
                          >
                            {r.product.name}
                          </Link>
                        ) : (
                          'produto desconhecido'
                        )}{' '}
                        · {new Date(r.createdAt).toLocaleDateString('pt-BR')}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed">{r.body}</p>
                    </div>
                    <Badge
                      variant={
                        r.status === 'APPROVED'
                          ? 'default'
                          : r.status === 'REJECTED'
                            ? 'destructive'
                            : 'secondary'
                      }
                    >
                      {STATUS_LABEL[r.status]}
                    </Badge>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {r.status !== 'APPROVED' && (
                      <Button
                        size="sm"
                        onClick={() =>
                          moderate.mutate({ id: r.id, status: 'APPROVED' })
                        }
                      >
                        <Check className="size-4" aria-hidden="true" />
                        Aprovar
                      </Button>
                    )}
                    {r.status !== 'REJECTED' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          moderate.mutate({ id: r.id, status: 'REJECTED' })
                        }
                      >
                        <X className="size-4" aria-hidden="true" />
                        Rejeitar
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDelete(r.id)}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      Remover
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {meta && meta.totalPages > 1 ? (
        <TablePagination
          page={page}
          totalPages={meta.totalPages}
          total={meta.total}
          onPageChange={setPage}
        />
      ) : null}
    </div>
  );
}
