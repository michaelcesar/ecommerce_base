import type { ReactNode } from 'react';

import { Label } from '@/components/ui/label';

/**
 * Invólucro padrão de um campo de formulário.
 *
 * Compõe rótulo, controle (children) e a mensagem de erro/dica, padronizando o
 * espaçamento e a acessibilidade (associação rótulo↔controle via `htmlFor`).
 *
 * @param props.label - Texto do rótulo.
 * @param props.htmlFor - Id do controle associado.
 * @param props.error - Mensagem de erro (tem precedência sobre a dica).
 * @param props.hint - Texto auxiliar opcional.
 * @param props.required - Sinaliza obrigatoriedade com um asterisco.
 * @param props.children - Controle do campo.
 */
export function FormField({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>
        {label}
        {/[:?.!]$/.test(label) ? '' : ':'}
        {required ? <span className="ml-0.5 text-red-500">*</span> : null}
      </Label>
      {children}
      {error ? (
        <p className="text-xs text-red-500">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
