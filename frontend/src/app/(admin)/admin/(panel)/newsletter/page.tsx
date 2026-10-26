'use client';

import { useFormik } from 'formik';
import { Mail, Send, Users } from 'lucide-react';
import { useState } from 'react';
import * as Yup from 'yup';

import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { EmptyState } from '@/components/molecules/EmptyState';
import { FormField } from '@/components/molecules/FormField';
import {
  TABLE_PAGE_SIZE,
  TablePagination,
} from '@/components/molecules/TablePagination';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Textarea } from '@/components/ui/textarea';
import {
  useAdminNewsletter,
  useNewsletterBroadcast,
} from '@/hooks/useNewsletter';

const schema = Yup.object({
  subject: Yup.string().min(2, 'Mínimo 2 caracteres.').required(),
  html: Yup.string().min(10, 'Mínimo 10 caracteres.').required(),
});

/** Gestão de newsletter — lista + envio em massa. */
export default function NewsletterPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAdminNewsletter({
    page,
    limit: TABLE_PAGE_SIZE,
  });
  const broadcast = useNewsletterBroadcast();

  const formik = useFormik({
    initialValues: { subject: '', html: '' },
    validationSchema: schema,
    onSubmit: (values, helpers) => {
      broadcast.mutate(values, { onSuccess: () => helpers.resetForm() });
    },
  });

  const subscribers = data?.items ?? [];
  const meta = data?.meta;

  return (
    <div>
      <AdminPageHeader
        title="Newsletter"
        description="Assinantes ativos e disparo em massa."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_400px]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
              Assinantes ({meta?.total ?? subscribers.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <TableSkeleton
                columns={[
                  { header: 'E-mail', cell: 'text' },
                  { header: 'Origem', cell: 'text' },
                  { header: 'Inscrito em', cell: 'text' },
                ]}
                rows={6}
              />
            ) : subscribers.length === 0 ? (
              <EmptyState
                title="Sem assinantes"
                description="Conforme clientes se cadastrarem, aparecem aqui."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>E-mail</TableHead>
                    <TableHead>Origem</TableHead>
                    <TableHead>Inscrito em</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subscribers.map((subscriber) => (
                    <TableRow key={subscriber.id}>
                      <TableCell className="text-sm">
                        {subscriber.email}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {subscriber.source ?? '—'}
                      </TableCell>
                      <TableCell className="text-xs">
                        {new Date(subscriber.subscribedAt).toLocaleDateString(
                          'pt-BR',
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            {meta && meta.totalPages > 1 ? (
              <TablePagination
                page={page}
                totalPages={meta.totalPages}
                total={meta.total}
                onPageChange={setPage}
              />
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Mail
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
              Disparar broadcast
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={formik.handleSubmit} className="space-y-4">
              <FormField
                label="Assunto"
                htmlFor="nl-subject"
                required
                error={
                  formik.touched.subject ? formik.errors.subject : undefined
                }
              >
                <Input id="nl-subject" {...formik.getFieldProps('subject')} />
              </FormField>
              <FormField
                label="Conteúdo HTML"
                htmlFor="nl-html"
                required
                hint="Cole o HTML completo do template."
                error={formik.touched.html ? formik.errors.html : undefined}
              >
                <Textarea
                  id="nl-html"
                  rows={12}
                  className="font-mono text-xs"
                  {...formik.getFieldProps('html')}
                />
              </FormField>
              <Button
                type="submit"
                disabled={broadcast.isPending}
                className="w-full"
              >
                <Send className="size-4" aria-hidden="true" />
                {broadcast.isPending ? 'Enviando…' : 'Disparar para todos'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
