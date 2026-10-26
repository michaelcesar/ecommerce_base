'use client';

import { AxiosError } from 'axios';
import { useFormik } from 'formik';
import { useRouter } from 'next/navigation';
import * as Yup from 'yup';

import { Logo } from '@/components/atoms/Logo';
import { PasswordInput } from '@/components/atoms/PasswordInput';
import { Button } from '@/components/ui/button';
import { authService } from '@/services/auth.service';

/** Esquema Yup do formulário de login. */
const loginSchema = Yup.object({
  email: Yup.string()
    .email('Informe um e-mail válido.')
    .required('Obrigatório.'),
  password: Yup.string()
    .min(8, 'A senha deve ter ao menos 8 caracteres.')
    .required('Obrigatório.'),
});

/**
 * Tela de acesso ao CMS administrativo.
 *
 * Formulário controlado por Formik com validação Yup em tempo real. Em caso de
 * sucesso, persiste a sessão (via `authService`) e redireciona ao painel; em
 * caso de falha, exibe mensagem de erro sem revelar qual credencial falhou.
 */
export default function LoginPage() {
  const router = useRouter();

  const formik = useFormik({
    initialValues: { email: '', password: '', root: '' },
    validationSchema: loginSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values, helpers) => {
      try {
        await authService.login({
          email: values.email,
          password: values.password,
        });
        router.push('/admin');
      } catch (error) {
        const message =
          error instanceof AxiosError && error.response?.status === 401
            ? 'Credenciais inválidas.'
            : 'Não foi possível entrar. Tente novamente.';
        helpers.setFieldError('root', message);
      }
    },
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5 text-foreground">
      <div className="w-full max-w-sm">
        <div className="flex justify-center">
          <Logo />
        </div>

        <h1 className="mt-10 text-center text-2xl">Acesso ao painel</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Entre com suas credenciais administrativas.
        </p>

        <form
          onSubmit={formik.handleSubmit}
          className="mt-10 space-y-5"
          noValidate
        >
          <div>
            <label htmlFor="email" className="text-sm font-medium">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(
                formik.touched.email && formik.errors.email,
              )}
              className="mt-2 h-11 w-full rounded-md border border-input bg-transparent px-4 text-sm outline-none focus:border-foreground"
              {...formik.getFieldProps('email')}
            />
            {formik.touched.email && formik.errors.email ? (
              <p className="mt-1.5 text-xs text-muted-foreground">
                {formik.errors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium"
            >
              Senha
            </label>
            <PasswordInput
              id="password"
              autoComplete="current-password"
              aria-invalid={Boolean(
                formik.touched.password && formik.errors.password,
              )}
              className="h-11 w-full rounded-md border border-input bg-transparent px-4 text-sm outline-none focus:border-foreground"
              {...formik.getFieldProps('password')}
            />
            {formik.touched.password && formik.errors.password ? (
              <p className="mt-1.5 text-xs text-muted-foreground">
                {formik.errors.password}
              </p>
            ) : null}
          </div>

          {formik.errors.root ? (
            <p className="rounded-md border border-border bg-muted px-4 py-3 text-sm">
              {formik.errors.root}
            </p>
          ) : null}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={formik.isSubmitting}
          >
            {formik.isSubmitting ? 'Entrando…' : 'Entrar'}
          </Button>
        </form>
      </div>
    </div>
  );
}
