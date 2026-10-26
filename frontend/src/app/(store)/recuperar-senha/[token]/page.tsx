'use client';

import { useFormik } from 'formik';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import * as Yup from 'yup';

import { Container } from '@/components/atoms/Container';
import { PasswordInput } from '@/components/atoms/PasswordInput';
import { FormField } from '@/components/molecules/FormField';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { passwordResetService } from '@/services/account.service';

const schema = Yup.object({
  password: Yup.string().min(8, 'Mínimo 8 caracteres.').required(),
  confirm: Yup.string()
    .oneOf([Yup.ref('password')], 'As senhas não batem.')
    .required(),
});

/**
 * Tela de confirmação: cliente clicou no link do e-mail e cria nova senha.
 */
export default function ResetPasswordTokenPage() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const formik = useFormik({
    initialValues: { password: '', confirm: '' },
    validationSchema: schema,
    onSubmit: async (values) => {
      try {
        await passwordResetService.confirm(token, values.password);
        toast.success('Senha redefinida. Faça login.');
        router.push('/');
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Falhou.');
      }
    },
  });

  return (
    <Container className="py-16 max-w-md">
      <SectionHeader
        eyebrow="Conta"
        title="Defina sua nova senha"
        description="Escolha algo único e seguro."
      />

      <Card className="mt-10">
        <CardContent className="pt-6">
          <form onSubmit={formik.handleSubmit} className="space-y-4">
            <FormField
              label="Nova senha"
              htmlFor="np"
              required
              error={
                formik.touched.password ? formik.errors.password : undefined
              }
            >
              <PasswordInput id="np" {...formik.getFieldProps('password')} />
            </FormField>
            <FormField
              label="Confirmar nova senha"
              htmlFor="nc"
              required
              error={formik.touched.confirm ? formik.errors.confirm : undefined}
            >
              <PasswordInput id="nc" {...formik.getFieldProps('confirm')} />
            </FormField>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button
              type="submit"
              disabled={formik.isSubmitting}
              className="w-full"
            >
              Redefinir senha
            </Button>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
}
