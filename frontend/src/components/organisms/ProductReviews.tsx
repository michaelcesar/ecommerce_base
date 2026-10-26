'use client';

import { useFormik } from 'formik';
import { Star } from 'lucide-react';
import { useState } from 'react';
import * as Yup from 'yup';

import { FormField } from '@/components/molecules/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  useCreateReview,
  useProductReviewSummary,
  useProductReviews,
} from '@/hooks/useProductReviews';
import { cn } from '@/lib/utils';

const schema = Yup.object({
  authorName: Yup.string().min(2, 'Informe seu nome.').required('Obrigatório.'),
  rating: Yup.number().min(1).max(5).required(),
  body: Yup.string().min(4, 'Conte um pouco mais.').required('Obrigatório.'),
});

/**
 * Bloco de avaliações de produto (vitrine).
 *
 * Mostra a média + distribuição por estrela, as avaliações aprovadas e um
 * formulário inline para o cliente escrever a sua (vai para `PENDING` até a
 * moderação aprovar).
 */
export function ProductReviews({ productId }: { productId: string }) {
  const reviews = useProductReviews(productId);
  const summary = useProductReviewSummary(productId);
  const create = useCreateReview();
  const [open, setOpen] = useState(false);

  const formik = useFormik({
    initialValues: { authorName: '', rating: 5, body: '' },
    validationSchema: schema,
    onSubmit: (values, helpers) => {
      create.mutate(
        { productId, ...values },
        {
          onSuccess: () => {
            helpers.resetForm();
            setOpen(false);
          },
        },
      );
    },
  });

  const data = summary.data ?? {
    total: 0,
    average: 0,
    buckets: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  };

  return (
    <section className="border-t border-border pt-12">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Avaliações</h2>
          <div className="mt-3 flex items-center gap-3">
            <Stars value={data.average} size={20} />
            <span className="text-sm tabular-nums">
              {data.average.toFixed(1)} / 5
            </span>
            <span className="text-sm text-muted-foreground">
              · {data.total} avaliaç{data.total === 1 ? 'ão' : 'ões'}
            </span>
          </div>

          {data.total > 0 && (
            <ul className="mt-5 space-y-1.5 max-w-xs">
              {([5, 4, 3, 2, 1] as const).map((star) => {
                const count = data.buckets[star] ?? 0;
                const ratio = data.total ? (count / data.total) * 100 : 0;
                return (
                  <li
                    key={star}
                    className="flex items-center gap-3 text-xs text-muted-foreground"
                  >
                    <span className="w-6 text-right tabular-nums">{star}★</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-foreground"
                        style={{ width: `${ratio}%` }}
                      />
                    </div>
                    <span className="w-6 tabular-nums">{count}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <Button variant="outline" onClick={() => setOpen((v) => !v)}>
          {open ? 'Cancelar' : 'Escrever avaliação'}
        </Button>
      </div>

      {open && (
        <form
          onSubmit={formik.handleSubmit}
          className="mt-8 rounded-xl border border-border bg-muted/20 p-5 space-y-4"
        >
          <FormField
            label="Seu nome"
            htmlFor="review-name"
            required
            error={
              formik.touched.authorName ? formik.errors.authorName : undefined
            }
          >
            <Input id="review-name" {...formik.getFieldProps('authorName')} />
          </FormField>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Sua nota
            </p>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-label={`${value} estrela${value > 1 ? 's' : ''}`}
                  onClick={() => void formik.setFieldValue('rating', value)}
                  className="rounded p-1 transition-colors hover:bg-muted"
                >
                  <Star
                    className={cn(
                      'size-6',
                      value <= formik.values.rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-muted-foreground/40',
                    )}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>

          <FormField
            label="Sua opinião"
            htmlFor="review-body"
            required
            error={formik.touched.body ? formik.errors.body : undefined}
          >
            <Textarea
              id="review-body"
              rows={4}
              {...formik.getFieldProps('body')}
            />
          </FormField>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? 'Enviando…' : 'Enviar avaliação'}
            </Button>
          </div>
        </form>
      )}

      <ul className="mt-10 space-y-6">
        {reviews.isLoading ? (
          <li className="text-sm text-muted-foreground">Carregando…</li>
        ) : (reviews.data ?? []).length === 0 ? (
          <li className="text-sm text-muted-foreground">
            Ainda não há avaliações para esta peça. Seja o primeiro.
          </li>
        ) : (
          (reviews.data ?? []).map((r) => (
            <li
              key={r.id}
              className="border-b border-border pb-6 last:border-b-0"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{r.authorName}</p>
                <Stars value={r.rating} size={14} />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {r.body}
              </p>
              <p className="mt-2 text-[11px] text-muted-foreground/70">
                {new Date(r.createdAt).toLocaleDateString('pt-BR')}
              </p>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}

/** Estrelas com preenchimento proporcional (suporta meia estrela visual). */
function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <div className="flex" aria-label={`${value.toFixed(1)} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          width={size}
          height={size}
          className={cn(
            i <= Math.round(value)
              ? 'fill-amber-400 text-amber-400'
              : 'text-muted-foreground/30',
          )}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}
