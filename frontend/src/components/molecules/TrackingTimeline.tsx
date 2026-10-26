'use client';

import { Check, Circle, Clock } from 'lucide-react';

import { cn } from '@/lib/utils';
import type { OrderTrackingEvent } from '@/types/admin';

interface TrackingTimelineProps {
  events: OrderTrackingEvent[];
  emptyHint?: string;
}

/**
 * Linha do tempo vertical de eventos de rastreio.
 *
 * O evento mais recente fica destacado (preenchido + cor de foreground); os
 * anteriores ficam em estado "concluído". Eventos sem `isPrimary` aparecem
 * como sub-itens (cor mais sutil).
 */
export function TrackingTimeline({ events, emptyHint }: TrackingTimelineProps) {
  if (events.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
        {emptyHint ?? 'Ainda não há eventos de rastreio para este pedido.'}
      </div>
    );
  }

  const sorted = [...events].sort(
    (a, b) =>
      new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime(),
  );

  return (
    <ol className="space-y-5">
      {sorted.map((event, index) => {
        const isCurrent = index === 0;
        return (
          <li key={event.id} className="flex gap-4">
            <div className="relative flex flex-col items-center">
              <div
                className={cn(
                  'flex size-7 items-center justify-center rounded-full border-2 transition-colors',
                  isCurrent
                    ? 'border-foreground bg-foreground text-background'
                    : event.isPrimary
                      ? 'border-border bg-background text-muted-foreground'
                      : 'border-border bg-muted text-muted-foreground/60',
                )}
              >
                {isCurrent ? (
                  <Clock className="size-3.5" aria-hidden="true" />
                ) : event.isPrimary ? (
                  <Check className="size-3.5" aria-hidden="true" />
                ) : (
                  <Circle className="size-2 fill-current" aria-hidden="true" />
                )}
              </div>
              {index < sorted.length - 1 && (
                <span
                  aria-hidden="true"
                  className="mt-1 w-0.5 flex-1 bg-border"
                />
              )}
            </div>
            <div className="-mt-1 flex-1 pb-2">
              <p
                className={cn(
                  'text-sm font-medium leading-tight',
                  isCurrent ? 'text-foreground' : 'text-foreground/80',
                )}
              >
                {event.status}
              </p>
              {event.description && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {event.description}
                </p>
              )}
              <p className="mt-1.5 text-[11px] text-muted-foreground/70">
                {new Date(event.occurredAt).toLocaleString('pt-BR', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
                {event.location ? ` · ${event.location}` : ''}
                {event.author?.name ? ` · ${event.author.name}` : ''}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
