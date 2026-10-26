'use client';

import { ArrowLeft, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { StatusBadge } from '@/components/molecules/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import {
  useAddCustomerNote,
  useAdminCustomer,
  useRemoveCustomerNote,
  useSetCustomerTags,
} from '@/hooks/useAdminCustomers';
import { formatCurrency } from '@/lib/utils';

/**
 * Detalhe de um cliente — KPIs, pedidos recentes, tags livres e notas
 * internas do time.
 */
export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { data, isLoading } = useAdminCustomer(id);
  const setTags = useSetCustomerTags();
  const addNote = useAddCustomerNote();
  const removeNote = useRemoveCustomerNote(id ?? '');

  const [tagDraft, setTagDraft] = useState('');
  const [noteDraft, setNoteDraft] = useState('');

  if (isLoading || !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const addTag = () => {
    const t = tagDraft.trim();
    if (!t || data.tags.includes(t)) return;
    setTags.mutate({ id: data.id, tags: [...data.tags, t] });
    setTagDraft('');
  };

  const removeTag = (t: string) => {
    setTags.mutate({ id: data.id, tags: data.tags.filter((x) => x !== t) });
  };

  const submitNote = () => {
    const body = noteDraft.trim();
    if (!body) return;
    addNote.mutate(
      { id: data.id, body },
      { onSuccess: () => setNoteDraft('') },
    );
  };

  return (
    <div>
      <Link
        href="/admin/clientes"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Voltar
      </Link>

      <AdminPageHeader title={data.name} description={data.email} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <KpiTile label="Pedidos" value={String(data.ordersCount)} />
        <KpiTile label="LTV" value={formatCurrency(data.lifetimeValue)} />
        <KpiTile
          label="Ticket médio"
          value={formatCurrency(data.averageTicket)}
        />
        <KpiTile
          label="Último pedido"
          value={
            data.lastOrderAt
              ? new Date(data.lastOrderAt).toLocaleDateString('pt-BR')
              : '—'
          }
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tags</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {data.tags.length === 0 && (
                <span className="text-xs text-muted-foreground">
                  Sem tags ainda.
                </span>
              )}
              {data.tags.map((t) => (
                <Badge
                  key={t}
                  variant="secondary"
                  className="cursor-pointer"
                  onClick={() => removeTag(t)}
                >
                  {t} ×
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Nova tag (ex.: VIP)"
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value)}
                onKeyDown={(e) =>
                  e.key === 'Enter' && (e.preventDefault(), addTag())
                }
              />
              <Button onClick={addTag} disabled={!tagDraft.trim()}>
                Adicionar
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Notas internas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
              {data.notes.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Sem notas. Adicione a primeira abaixo.
                </p>
              )}
              {data.notes.map((n) => (
                <div
                  key={n.id}
                  className="rounded-md border border-border bg-muted/30 p-3 text-sm"
                >
                  <p className="leading-relaxed">{n.body}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {n.author?.name ?? 'Sistema'} ·{' '}
                      {new Date(n.createdAt).toLocaleDateString('pt-BR')}
                    </span>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Remover nota"
                      onClick={() => removeNote.mutate(n.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <Textarea
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                rows={3}
                placeholder="Cliente perguntou sobre…"
              />
              <Button onClick={submitNote} disabled={!noteDraft.trim()}>
                Salvar nota
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-base">Pedidos recentes</CardTitle>
        </CardHeader>
        <CardContent>
          {data.orders.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Sem pedidos registrados.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {data.orders.map((o) => (
                <li
                  key={o.id}
                  className="flex items-center justify-between py-3"
                >
                  <div>
                    <p className="font-mono text-xs text-muted-foreground">
                      #{o.id.slice(0, 8)}
                    </p>
                    <p className="text-sm">
                      {o.items.length} item{o.items.length === 1 ? '' : 's'} ·{' '}
                      {formatCurrency(Number(o.total))}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(o.createdAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <StatusBadge status={o.status} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function KpiTile({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </p>
        <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
      </CardContent>
    </Card>
  );
}
