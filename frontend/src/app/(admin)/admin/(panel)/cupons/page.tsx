'use client';

import { Edit, Plus, Search, Tag, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { useConfirm } from '@/components/molecules/ConfirmDialog';
import { EmptyState } from '@/components/molecules/EmptyState';
import {
  TABLE_PAGE_SIZE,
  TableFillerRows,
  TablePagination,
} from '@/components/molecules/TablePagination';
import { CouponFormModal } from '@/components/organisms/CouponFormModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from '@/components/ui/table';
import { useAdminCoupons, useDeleteCoupon } from '@/hooks/useAdminCoupons';
import { richTextToPlainText } from '@/lib/rich-text';
import { formatCurrency } from '@/lib/utils';
import type { Coupon } from '@/types/admin';

/** Página de gestão de cupons de desconto. */
export default function CouponsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { data, isLoading } = useAdminCoupons({
    page,
    limit: TABLE_PAGE_SIZE,
    search: search || undefined,
  });
  const remove = useDeleteCoupon();
  const confirm = useConfirm();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | undefined>(undefined);

  const openCreate = () => {
    setEditing(undefined);
    setModalOpen(true);
  };

  const openEdit = (coupon: Coupon) => {
    setEditing(coupon);
    setModalOpen(true);
  };

  const handleDelete = async (coupon: Coupon) => {
    const ok = await confirm({
      title: 'Remover cupom?',
      description: `O cupom "${coupon.code}" deixará de funcionar no checkout.`,
      confirmLabel: 'Remover',
    });
    if (ok) remove.mutate(coupon.id);
  };

  const pageCoupons = data?.items ?? [];
  const meta = data?.meta;

  return (
    <div>
      <AdminPageHeader
        title="Cupons"
        description="Cupons de desconto aplicáveis no carrinho da vitrine."
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            Novo cupom
          </Button>
        }
      />

      <div className="mb-6 max-w-sm">
        <Input
          placeholder="Buscar cupons…"
          leftIcon={<Search />}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {isLoading ? (
        <TableSkeleton
          columns={[
            { header: 'Código', cell: 'text' },
            { header: 'Tipo', cell: 'text' },
            { header: 'Valor', cell: 'text' },
            { header: 'Usos', cell: 'text' },
            { header: 'Status', cell: 'badge' },
            { header: 'Validade', cell: 'text' },
            { header: 'Ações', cell: 'actions' },
          ]}
          rows={6}
        />
      ) : pageCoupons.length === 0 ? (
        <EmptyState
          title="Nenhum cupom cadastrado"
          description="Crie cupons percentuais ou de valor fixo para campanhas."
          action={<Button onClick={openCreate}>Criar cupom</Button>}
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Usos</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Validade</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageCoupons.map((coupon) => (
                <TableRow key={coupon.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Tag className="size-4 text-muted-foreground" />
                      <span className="font-mono font-medium">
                        {coupon.code}
                      </span>
                    </div>
                    {coupon.description && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {richTextToPlainText(coupon.description)}
                      </p>
                    )}
                  </TableCell>
                  <TableCell className="text-xs">
                    {coupon.type === 'PERCENT' ? 'Percentual' : 'Valor fixo'}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {coupon.type === 'PERCENT'
                      ? `${Number(coupon.value).toFixed(0)}%`
                      : formatCurrency(Number(coupon.value))}
                  </TableCell>
                  <TableCell className="text-xs tabular-nums">
                    {coupon.usedCount}
                    {coupon.maxUses ? ` / ${coupon.maxUses}` : ' / ∞'}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        coupon.status === 'ACTIVE' ? 'default' : 'secondary'
                      }
                    >
                      {coupon.status === 'ACTIVE' ? 'Ativo' : 'Arquivado'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs">
                    {coupon.expiresAt
                      ? new Date(coupon.expiresAt).toLocaleDateString('pt-BR')
                      : '—'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => openEdit(coupon)}
                        aria-label="Editar"
                      >
                        <Edit className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDelete(coupon)}
                        aria-label="Remover"
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              <TableFillerRows current={pageCoupons.length} columns={7} />
            </TableBody>
          </Table>
        </Card>
      )}

      {meta && meta.totalPages > 1 ? (
        <TablePagination
          page={page}
          totalPages={meta.totalPages}
          total={meta.total}
          onPageChange={setPage}
        />
      ) : null}

      <CouponFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        coupon={editing}
      />
    </div>
  );
}
