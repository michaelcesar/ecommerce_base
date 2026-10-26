import { cn, formatCurrency } from '@/lib/utils';

/**
 * Propriedades do componente de preço.
 */
interface PriceProps {
  /** Valor monetário. Aceita `string` (Decimal serializado) ou `number`. */
  value: string | number;
  className?: string;
}

/**
 * Exibe um valor monetário formatado em Real brasileiro.
 *
 * Normaliza a entrada (o backend serializa `Decimal` como `string`) antes de
 * formatar, garantindo consistência visual no catálogo.
 *
 * @param props - Valor e classes adicionais.
 */
export function Price({ value, className }: PriceProps) {
  const amount = typeof value === 'string' ? Number(value) : value;
  return (
    <span className={cn('font-medium tabular-nums', className)}>
      {formatCurrency(amount)}
    </span>
  );
}
