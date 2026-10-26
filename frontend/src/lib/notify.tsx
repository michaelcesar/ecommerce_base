'use client';

import { Bell, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface ProgressArgs {
  /** Identificador estável do toast — permite atualizar a mesma notificação. */
  id: string;
  /** Rótulo no topo (ex.: "Enviando imagens"). */
  title: string;
  /** Conteúdo descritivo abaixo do rótulo. */
  description?: string;
  /** Percentual atual (0-100). */
  percent: number;
  /** Quando `true`, troca o sino pelo check e dispensa após `dismissAfterMs`. */
  done?: boolean;
  /** Tempo (ms) até o toast sumir após `done`. */
  dismissAfterMs?: number;
}

/**
 * Exibe (ou atualiza) uma notificação de progresso fixa no canto inferior
 * direito.
 *
 * Reaproveita o mesmo `id` em chamadas sucessivas para que a UI mostre uma
 * única notificação que vai atualizando a barra. Quando `done = true`, troca o
 * ícone para um check e agenda o auto-dismiss.
 */
export function notifyProgress({
  id,
  title,
  description,
  percent,
  done = false,
  dismissAfterMs = 2500,
}: ProgressArgs) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));

  toast.custom(
    () => (
      <div className="flex w-[340px] items-center gap-3 rounded-md border border-border bg-background p-4 shadow-md">
        <div className="flex-1">
          <p className="text-sm font-medium">{title}</p>
          {description ? (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {description}
            </p>
          ) : null}
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-foreground transition-[width] duration-200"
              style={{ width: `${clamped}%` }}
            />
          </div>
        </div>
        {done ? (
          <CheckCircle2
            className="size-4 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
        ) : (
          <Bell
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        )}
      </div>
    ),
    {
      id,
      position: 'bottom-right',
      duration: done ? dismissAfterMs : Infinity,
    },
  );
}

/**
 * Dispensa imediatamente uma notificação de progresso pelo `id` (usado em
 * cenários de erro, quando preferimos remover a barra sem completá-la).
 */
export function dismissProgress(id: string) {
  toast.dismiss(id);
}
