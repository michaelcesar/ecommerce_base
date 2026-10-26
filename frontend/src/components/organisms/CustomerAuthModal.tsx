'use client';

import { AxiosError } from 'axios';
import { useFormik } from 'formik';
import { Mail, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import * as Yup from 'yup';

import { PasswordInput } from '@/components/atoms/PasswordInput';
import { FormField } from '@/components/molecules/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCustomerAuth } from '@/contexts/customer-auth-context';

const loginSchema = Yup.object({
  email: Yup.string().email('E-mail inválido.').required('Obrigatório.'),
  password: Yup.string()
    .min(8, 'Mínimo 8 caracteres.')
    .required('Obrigatório.'),
});

const registerSchema = Yup.object({
  name: Yup.string()
    .min(2, 'Informe seu nome completo.')
    .required('Obrigatório.'),
  email: Yup.string().email('E-mail inválido.').required('Obrigatório.'),
  password: Yup.string()
    .min(8, 'Mínimo 8 caracteres.')
    .required('Obrigatório.'),
  passwordConfirm: Yup.string()
    .oneOf([Yup.ref('password')], 'As senhas não coincidem.')
    .required('Obrigatório.'),
});

/**
 * Modal de autenticação da vitrine com abas Login e Cadastro.
 *
 * Usa Formik + Yup com validação em tempo real. Após login ou cadastro bem
 * sucedido, fecha automaticamente.
 */
export function CustomerAuthModal() {
  const { authModalOpen, closeAuthModal, initialTab, login, register } =
    useCustomerAuth();
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [rootError, setRootError] = useState('');

  useEffect(() => {
    if (authModalOpen) {
      setTab(initialTab);
      setRootError('');
    }
  }, [authModalOpen, initialTab]);

  useEffect(() => {
    if (!authModalOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [authModalOpen, closeAuthModal]);

  const loginFormik = useFormik({
    initialValues: { email: '', password: '' },
    validationSchema: loginSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values, helpers) => {
      setRootError('');
      try {
        await login(values);
        closeAuthModal();
      } catch (err) {
        const msg =
          err instanceof AxiosError && err.response?.status === 401
            ? 'E-mail ou senha incorretos.'
            : 'Não foi possível entrar. Tente novamente.';
        helpers.setSubmitting(false);
        setRootError(msg);
      }
    },
  });

  const registerFormik = useFormik({
    initialValues: { name: '', email: '', password: '', passwordConfirm: '' },
    validationSchema: registerSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values, helpers) => {
      setRootError('');
      try {
        await register({
          name: values.name,
          email: values.email,
          password: values.password,
        });
        closeAuthModal();
      } catch (err) {
        const msg =
          err instanceof AxiosError && err.response?.status === 409
            ? 'Este e-mail já está em uso.'
            : 'Não foi possível criar a conta. Tente novamente.';
        helpers.setSubmitting(false);
        setRootError(msg);
      }
    },
  });

  if (!authModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[var(--app-z-modal)] flex items-end sm:items-center justify-center bg-black/60 p-4"
      onClick={closeAuthModal}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={tab === 'login' ? 'Entrar na conta' : 'Criar conta'}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-border bg-background text-foreground shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 pt-5">
          <div className="flex gap-6">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setRootError('');
              }}
              className={[
                'pb-1 text-sm font-medium transition-colors border-b-2',
                tab === 'login'
                  ? 'border-foreground text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              ].join(' ')}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setRootError('');
              }}
              className={[
                'pb-1 text-sm font-medium transition-colors border-b-2',
                tab === 'register'
                  ? 'border-foreground text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              ].join(' ')}
            >
              Criar conta
            </button>
          </div>
          <button
            type="button"
            aria-label="Fechar"
            onClick={closeAuthModal}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-5">
          {tab === 'login' ? (
            <form
              onSubmit={loginFormik.handleSubmit}
              className="space-y-4"
              noValidate
            >
              <FormField
                label="E-mail"
                htmlFor="l-email"
                error={
                  loginFormik.touched.email
                    ? loginFormik.errors.email
                    : undefined
                }
              >
                <Input
                  id="l-email"
                  type="email"
                  autoComplete="email"
                  leftIcon={<Mail />}
                  {...loginFormik.getFieldProps('email')}
                />
              </FormField>
              <FormField
                label="Senha"
                htmlFor="l-pwd"
                error={
                  loginFormik.touched.password
                    ? loginFormik.errors.password
                    : undefined
                }
              >
                <PasswordInput
                  id="l-pwd"
                  autoComplete="current-password"
                  {...loginFormik.getFieldProps('password')}
                />
              </FormField>
              {rootError ? (
                <p className="rounded-md bg-muted px-3 py-2 text-xs text-red-500">
                  {rootError}
                </p>
              ) : null}
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={loginFormik.isSubmitting}
              >
                {loginFormik.isSubmitting ? 'Entrando…' : 'Entrar'}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Não tem conta?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setTab('register');
                    setRootError('');
                  }}
                  className="underline underline-offset-4 hover:text-foreground"
                >
                  Cadastre-se
                </button>
              </p>
            </form>
          ) : (
            <form
              onSubmit={registerFormik.handleSubmit}
              className="space-y-4"
              noValidate
            >
              <FormField
                label="Nome completo"
                htmlFor="r-name"
                error={
                  registerFormik.touched.name
                    ? registerFormik.errors.name
                    : undefined
                }
              >
                <Input
                  id="r-name"
                  type="text"
                  autoComplete="name"
                  leftIcon={<User />}
                  {...registerFormik.getFieldProps('name')}
                />
              </FormField>
              <FormField
                label="E-mail"
                htmlFor="r-email"
                error={
                  registerFormik.touched.email
                    ? registerFormik.errors.email
                    : undefined
                }
              >
                <Input
                  id="r-email"
                  type="email"
                  autoComplete="email"
                  leftIcon={<Mail />}
                  {...registerFormik.getFieldProps('email')}
                />
              </FormField>
              <FormField
                label="Senha"
                htmlFor="r-pwd"
                error={
                  registerFormik.touched.password
                    ? registerFormik.errors.password
                    : undefined
                }
              >
                <PasswordInput
                  id="r-pwd"
                  autoComplete="new-password"
                  {...registerFormik.getFieldProps('password')}
                />
              </FormField>
              <FormField
                label="Confirmar senha"
                htmlFor="r-pwd2"
                error={
                  registerFormik.touched.passwordConfirm
                    ? registerFormik.errors.passwordConfirm
                    : undefined
                }
              >
                <PasswordInput
                  id="r-pwd2"
                  autoComplete="new-password"
                  {...registerFormik.getFieldProps('passwordConfirm')}
                />
              </FormField>
              {rootError ? (
                <p className="rounded-md bg-muted px-3 py-2 text-xs text-red-500">
                  {rootError}
                </p>
              ) : null}
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={registerFormik.isSubmitting}
              >
                {registerFormik.isSubmitting
                  ? 'Criando conta…'
                  : 'Criar conta grátis'}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Já tem conta?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setRootError('');
                  }}
                  className="underline underline-offset-4 hover:text-foreground"
                >
                  Entrar
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
