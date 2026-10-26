'use client';

import { Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Container } from '@/components/atoms/Container';
import { useConfirm } from '@/components/molecules/ConfirmDialog';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { AddressFormModal } from '@/components/organisms/AddressFormModal';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useCustomerAuth } from '@/contexts/customer-auth-context';
import { useDeleteAddress, useMyAddresses } from '@/hooks/useAddresses';
import type { CustomerAddress } from '@/types/admin';

/** CRUD de endereços do cliente (page enxuta — toda a edição vive no organism). */
export default function MyAddressesPage() {
  const { isLoggedIn, openAuthModal } = useCustomerAuth();
  const { data, isLoading } = useMyAddresses();
  const remove = useDeleteAddress();
  const confirm = useConfirm();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerAddress | null>(null);

  if (!isLoggedIn) {
    return (
      <Container className="py-20 text-center">
        <p className="text-sm text-muted-foreground">
          Faça login para gerenciar endereços.
        </p>
        <Button className="mt-5" onClick={() => openAuthModal('login')}>
          Entrar
        </Button>
      </Container>
    );
  }

  const openCreate = () => {
    setEditing(null);
    setOpen(true);
  };

  const openEdit = (address: CustomerAddress) => {
    setEditing(address);
    setOpen(true);
  };

  const handleDelete = async (address: CustomerAddress) => {
    const ok = await confirm({
      title: 'Remover endereço?',
      description: `O endereço "${address.label ?? address.street}" será removido da sua conta.`,
      confirmLabel: 'Remover',
    });
    if (ok) remove.mutate(address.id);
  };

  const addresses = data ?? [];

  return (
    <Container className="py-12 sm:py-16">
      <SectionHeader
        eyebrow="Sua área"
        title="Endereços"
        description="Cadastre endereços para usar no checkout sem digitar de novo."
      />

      <div className="mt-8 flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          Novo endereço
        </Button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {isLoading
          ? Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-40 w-full" />
            ))
          : addresses.map((address) => (
              <Card key={address.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {address.label && (
                        <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                          {address.label}
                        </p>
                      )}
                      <p className="font-medium">{address.recipient}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {address.street}, {address.number}
                        {address.complement ? ` · ${address.complement}` : ''}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {address.neighborhood} · {address.city}/{address.state}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {address.zip}
                      </p>
                      {address.isDefault && (
                        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-foreground/10 px-2 py-0.5 text-[11px]">
                          <Star className="size-3" aria-hidden="true" />
                          Padrão
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Editar"
                        onClick={() => openEdit(address)}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Remover"
                        onClick={() => handleDelete(address)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
      </div>

      {addresses.length === 0 && !isLoading && (
        <p className="mt-8 text-center text-sm text-muted-foreground">
          Você ainda não cadastrou nenhum endereço.
        </p>
      )}

      <AddressFormModal
        open={open}
        onClose={() => setOpen(false)}
        address={editing}
      />
    </Container>
  );
}
