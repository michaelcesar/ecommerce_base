import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /**
   * Ícone exibido à esquerda do campo. Quando presente, aumenta `padding-left`
   * para não sobrepor o conteúdo. Use ícones do `lucide-react` em `size-4`
   * para harmonizar com o design system.
   */
  leftIcon?: ReactNode;
  /** Ícone exibido à direita do campo (ex.: validador, unidade). */
  rightIcon?: ReactNode;
}

/**
 * Campo de texto padrão do design system.
 *
 * Sempre que `leftIcon` (ou `rightIcon`) é informado, o input é envolto num
 * wrapper relativo e o ícone fica `absolute` com cor sutil — o padding interno
 * é ajustado automaticamente para não colidir com o texto digitado.
 */
const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, leftIcon, rightIcon, ...props }, ref) => {
    const base =
      'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50';

    if (!leftIcon && !rightIcon) {
      return (
        <input
          type={type}
          className={cn(base, className)}
          ref={ref}
          {...props}
        />
      );
    }

    return (
      <div className="relative">
        {leftIcon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 items-center text-muted-foreground [&>svg]:size-4"
          >
            {leftIcon}
          </span>
        )}
        <input
          type={type}
          className={cn(
            base,
            leftIcon && 'pl-9',
            rightIcon && 'pr-9',
            className,
          )}
          ref={ref}
          {...props}
        />
        {rightIcon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 items-center text-muted-foreground [&>svg]:size-4"
          >
            {rightIcon}
          </span>
        )}
      </div>
    );
  },
);
Input.displayName = 'Input';

export { Input };
