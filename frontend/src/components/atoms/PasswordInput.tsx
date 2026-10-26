'use client';

import { Eye, EyeOff } from 'lucide-react';
import { forwardRef, useState } from 'react';

import { Input, type InputProps } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/**
 * Campo de senha com alternância de visibilidade.
 *
 * Encapsula o {@link Input} adicionando um botão de "olho" que troca o `type`
 * entre `password` e `text`, permitindo revelar ou ocultar o valor digitado.
 * Encaminha `ref` e todas as props de input (ex.: as de `formik.getFieldProps`),
 * exceto `type`, que é controlado internamente. Reserva espaço à direita
 * (`pr-10`) para o botão não cobrir o texto.
 *
 * @param props.className - Classes extras aplicadas ao input subjacente.
 */
export const PasswordInput = forwardRef<
  HTMLInputElement,
  Omit<InputProps, 'type'>
>(({ className, ...props }, ref) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        ref={ref}
        type={visible ? 'text' : 'password'}
        className={cn(className, 'pr-10')}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
});
PasswordInput.displayName = 'PasswordInput';
