'use client';

import { useFormik } from 'formik';
import { Check, Mail } from 'lucide-react';
import { useState } from 'react';
import * as Yup from 'yup';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSubscribeNewsletter } from '@/hooks/useNewsletter';

const schema = Yup.object({
  email: Yup.string().email('E-mail inválido.').required('Obrigatório.'),
});

interface NewsletterSignupProps {
  /** Origem do lead — vai para o relatório de aquisição. */
  source?: string;
  className?: string;
}

/**
 * Formulário de inscrição em newsletter (footer/popup).
 *
 * Mostra estado de sucesso inline após o submit. Endpoint público, sem
 * exigir login. O backend é idempotente, então re-submeter o mesmo e-mail
 * não causa erro.
 */
export function NewsletterSignup({
  source = 'footer',
  className,
}: NewsletterSignupProps) {
  const subscribe = useSubscribeNewsletter();
  const [done, setDone] = useState(false);

  const formik = useFormik({
    initialValues: { email: '' },
    validationSchema: schema,
    onSubmit: (values) => {
      subscribe.mutate(
        { email: values.email, source },
        { onSuccess: () => setDone(true) },
      );
    },
  });

  if (done) {
    return (
      <p className={`flex items-center gap-2 text-sm ${className ?? ''}`}>
        <Check className="size-4 text-emerald-500" aria-hidden="true" />
        Pronto — fique de olho na caixa de entrada.
      </p>
    );
  }

  return (
    <form
      onSubmit={formik.handleSubmit}
      className={`flex flex-col gap-2 sm:flex-row sm:items-stretch ${
        className ?? ''
      }`}
    >
      <div className="relative flex-1">
        <Mail
          className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="email"
          placeholder="seu@email.com"
          aria-label="E-mail para newsletter"
          className="h-11 pl-9"
          {...formik.getFieldProps('email')}
        />
      </div>
      <Button
        type="submit"
        size="lg"
        disabled={subscribe.isPending}
        className="h-11 shrink-0"
      >
        {subscribe.isPending ? 'Enviando…' : 'Quero novidades'}
      </Button>
    </form>
  );
}
