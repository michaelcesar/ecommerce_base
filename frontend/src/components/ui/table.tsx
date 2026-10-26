import {
  forwardRef,
  type HTMLAttributes,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from 'react';

import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * Primitivos de tabela do design system (base shadcn, personalizada com os
 * tokens do projeto).
 *
 * Diferenças em relação ao shadcn padrão, para manter a identidade do CMS: a
 * tabela é envolvida por um contêiner com borda arredondada, o cabeçalho recebe
 * fundo `muted` e os títulos de coluna usam caixa-alta espaçada. São primitivos
 * finos e composáveis — sem uma abstração rígida de "DataTable".
 */
const Table = forwardRef<HTMLTableElement, HTMLAttributes<HTMLTableElement>>(
  ({ className, ...props }, ref) => (
    <div className="w-full overflow-x-auto rounded-lg border border-border">
      <table
        ref={ref}
        className={cn('w-full border-collapse text-sm', className)}
        {...props}
      />
    </div>
  ),
);
Table.displayName = 'Table';

const TableHeader = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn('border-b border-border bg-muted/40', className)}
    {...props}
  />
));
TableHeader.displayName = 'TableHeader';

const TableBody = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody ref={ref} className={className} {...props} />
));
TableBody.displayName = 'TableBody';

const TableFooter = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn('border-t border-border bg-muted/40 font-medium', className)}
    {...props}
  />
));
TableFooter.displayName = 'TableFooter';

const TableRow = forwardRef<
  HTMLTableRowElement,
  HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn('border-b border-border last:border-0', className)}
    {...props}
  />
));
TableRow.displayName = 'TableRow';

const TableHead = forwardRef<
  HTMLTableCellElement,
  ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      'px-4 py-3 text-left align-middle text-xs font-semibold uppercase tracking-[var(--app-tracking-wide)] text-muted-foreground',
      className,
    )}
    {...props}
  />
));
TableHead.displayName = 'TableHead';

const TableCell = forwardRef<
  HTMLTableCellElement,
  TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn('px-4 py-3 align-middle', className)}
    {...props}
  />
));
TableCell.displayName = 'TableCell';

const TableCaption = forwardRef<
  HTMLTableCaptionElement,
  HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={cn('mt-4 text-sm text-muted-foreground', className)}
    {...props}
  />
));
TableCaption.displayName = 'TableCaption';

/** Tipo de conteúdo de uma célula-fantasma, que define a forma do skeleton. */
export type TableSkeletonCell =
  | 'text'
  | 'price'
  | 'badge'
  | 'media'
  | 'actions';

/** Definição de uma coluna do {@link TableSkeleton}. */
export interface TableSkeletonColumn {
  /** Rótulo do cabeçalho (mantido visível para fidelidade). */
  header: string;
  /** Forma do skeleton na célula do corpo (padrão: `text`). */
  cell?: TableSkeletonCell;
  /** Classes aplicadas ao cabeçalho e às células (ex.: `text-right`). */
  className?: string;
  /** Largura do skeleton para a forma `text` (ex.: `w-24`). */
  width?: string;
}

/**
 * Renderiza o skeleton de uma célula conforme sua forma declarada.
 *
 * @param column - Definição parcial da coluna (forma e largura).
 */
function SkeletonCell({
  cell,
  width,
}: Pick<TableSkeletonColumn, 'cell' | 'width'>) {
  switch (cell) {
    case 'media':
      return (
        <div className="flex items-center gap-3">
          <Skeleton className="size-12 shrink-0 rounded-md" />
          <Skeleton className="h-4 w-32" />
        </div>
      );
    case 'badge':
      return <Skeleton className="h-5 w-20 rounded-full" />;
    case 'price':
      return <Skeleton className="h-4 w-16" />;
    case 'actions':
      return (
        <div className="flex justify-end gap-2">
          <Skeleton className="size-8 rounded-md" />
          <Skeleton className="size-8 rounded-md" />
        </div>
      );
    default:
      return <Skeleton className={cn('h-4', width ?? 'w-24')} />;
  }
}

/**
 * Skeleton fiel de uma {@link Table} do CMS.
 *
 * Renderiza a própria tabela real (mesma borda, paddings e cabeçalhos visíveis)
 * com células-fantasma cuja forma é declarada por coluna (texto, preço, badge,
 * miniatura+nome ou botões de ação). Isso garante alinhamento e altura de linha
 * idênticos aos da listagem carregada.
 *
 * @param props.columns - Definição das colunas (cabeçalho + forma da célula).
 * @param props.rows - Número de linhas-fantasma (padrão: 8).
 */
export function TableSkeleton({
  columns,
  rows = 8,
}: {
  columns: TableSkeletonColumn[];
  rows?: number;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column.header} className={column.className}>
              {column.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <TableRow key={rowIndex}>
            {columns.map((column) => (
              <TableCell key={column.header} className={column.className}>
                <SkeletonCell cell={column.cell} width={column.width} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
};
