'use client';

import { useFormik } from 'formik';
import { Mail, User } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';
import { toast } from 'sonner';
import * as Yup from 'yup';

import { Container } from '@/components/atoms/Container';
import { PasswordInput } from '@/components/atoms/PasswordInput';
import { FormField } from '@/components/molecules/FormField';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useCustomerAuth } from '@/contexts/customer-auth-context';
import { accountService } from '@/services/account.service';

const profileSchema = Yup.object({
  name: Yup.string().min(2, 'Mínimo 2 caracteres.').required(),
  email: Yup.string().email('E-mail inválido.').required(),
});

const passwordSchema = Yup.object({
  current: Yup.string().required('Informe a senha atual.'),
  password: Yup.string()
    .min(8, 'Mínimo 8 caracteres.')
    .required('Informe a nova senha.'),
});

/**
 * Página de auto-serviço do cliente — edita perfil e troca senha.
 *
 * Pré-condição: cliente autenticado. Quando não está, mostra CTA para login.
 */
export default function MyAccountPage() {
  const { isLoggedIn, openAuthModal, user } = useCustomerAuth();

  const profile = useFormik({
    initialValues: { name: '', email: '' },
    validationSchema: profileSchema,
    onSubmit: async (values) => {
      try {
        await accountService.updateProfile(values);
        toast.success('Perfil atualizado.');
      } catch {
        toast.error('Não foi possível atualizar.');
      }
    },
  });

  const password = useFormik({
    initialValues: { current: '', password: '' },
    validationSchema: passwordSchema,
    onSubmit: async (values, helpers) => {
      try {
        await accountService.changePassword(values.current, values.password);
        toast.success('Senha alterada.');
        helpers.resetForm();
      } catch {
        toast.error('Senha atual incorreta.');
      }
    },
  });

  useEffect(() => {
    if (user) {
      void profile.setValues({ name: user.name, email: user.email });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!isLoggedIn) {
    return (
      <Container className="py-20 text-center">
        <p className="text-sm text-muted-foreground">
          Faça login para acessar sua conta.
        </p>
        <Button className="mt-5" onClick={() => openAuthModal('login')}>
          Entrar
        </Button>
      </Container>
    );
  }

  return (
    <Container className="py-12 sm:py-16">
      <SectionHeader
        eyebrow="Sua área"
        title="Minha conta"
        description="Edite seus dados, troque a senha e gerencie seus endereços."
      />

      <div className="mt-10 flex flex-col gap-4 sm:flex-row">
        <Button asChild variant="outline">
          <Link href="/minha-conta/enderecos">Meus endereços</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/meus-pedidos">Meus pedidos</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/favoritos">Favoritos</Link>
        </Button>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-base font-semibold mb-4">Perfil</h2>
            <form onSubmit={profile.handleSubmit} className="space-y-4">
              <FormField
                label="Nome"
                htmlFor="acc-name"
                required
                error={profile.touched.name ? profile.errors.name : undefined}
              >
                <Input
                  id="acc-name"
                  leftIcon={<User />}
                  {...profile.getFieldProps('name')}
                />
              </FormField>
              <FormField
                label="E-mail"
                htmlFor="acc-email"
                required
                error={profile.touched.email ? profile.errors.email : undefined}
              >
                <Input
                  id="acc-email"
                  type="email"
                  leftIcon={<Mail />}
                  {...profile.getFieldProps('email')}
                />
              </FormField>
              <Button type="submit" disabled={profile.isSubmitting}>
                Salvar perfil
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <h2 className="text-base font-semibold mb-4">Trocar senha</h2>
            <form onSubmit={password.handleSubmit} className="space-y-4">
              <FormField
                label="Senha atual"
                htmlFor="pw-current"
                required
                error={
                  password.touched.current ? password.errors.current : undefined
                }
              >
                <PasswordInput
                  id="pw-current"
                  {...password.getFieldProps('current')}
                />
              </FormField>
              <FormField
                label="Nova senha"
                htmlFor="pw-new"
                required
                error={
                  password.touched.password
                    ? password.errors.password
                    : undefined
                }
              >
                <PasswordInput
                  id="pw-new"
                  {...password.getFieldProps('password')}
                />
              </FormField>
              <Button type="submit" disabled={password.isSubmitting}>
                Salvar nova senha
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}
