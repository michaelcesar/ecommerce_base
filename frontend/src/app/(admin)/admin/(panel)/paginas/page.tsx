'use client';

import { useState } from 'react';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { FooterPagesBoard } from '@/components/organisms/FooterPagesBoard';
import { PageFormModal } from '@/components/organisms/PageFormModal';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminPages } from '@/hooks/useAdminPages';
import {
  PAGE_FOOTER_GROUP_LABEL,
  PAGE_FOOTER_GROUPS,
} from '@/lib/page-footer-groups';
import type { InstitutionalPage, PageFooterGroup } from '@/types/admin';

/** Skeleton para a linha de uma página dentro de um bloco. */
function PageRowSkeleton() {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-background p-2.5 shadow-sm">
      <Skeleton className="size-4 shrink-0" />
      <div className="min-w-0 flex-1 space-y-1">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-40" />
      </div>
      <Skeleton className="h-5 w-20 rounded-full shrink-0" />
      <div className="flex items-center gap-1">
        <Skeleton className="size-8 rounded-md" />
        <Skeleton className="size-8 rounded-md" />
      </div>
    </div>
  );
}

/** Skeleton para um bloco de páginas no FooterPagesBoard. */
function PageGroupSkeleton() {
  return (
    <section className="flex flex-col rounded-xl border border-border bg-surface/50">
      <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-5 w-8 rounded-full" />
        </div>
        <Skeleton className="h-9 w-16 rounded-md" />
      </header>
      <div className="space-y-2 p-3">
        {Array.from({ length: 2 }).map((_, i) => (
          <PageRowSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}

/** CMS de páginas institucionais, organizadas pelos blocos do rodapé. */
export default function AdminPagesPage() {
  const { data, isLoading } = useAdminPages({ limit: 100 });

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<InstitutionalPage | null>(null);
  const [group, setGroup] = useState<PageFooterGroup>('INSTITUTIONAL');

  const openCreate = (footerGroup: PageFooterGroup) => {
    setEditing(null);
    setGroup(footerGroup);
    setOpen(true);
  };

  const openEdit = (page: InstitutionalPage) => {
    setEditing(page);
    setOpen(true);
  };

  return (
    <div>
      <AdminPageHeader
        title="Páginas institucionais"
        description="Organize as páginas pelos blocos do rodapé e defina a ordem arrastando."
      />

      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {PAGE_FOOTER_GROUPS.map((group) => (
            <PageGroupSkeleton key={group} />
          ))}
        </div>
      ) : (
        <FooterPagesBoard
          pages={data?.items ?? []}
          onCreate={openCreate}
          onEdit={openEdit}
        />
      )}

      <PageFormModal
        open={open}
        onClose={() => setOpen(false)}
        page={editing}
        defaultFooterGroup={group}
      />
    </div>
  );
}
