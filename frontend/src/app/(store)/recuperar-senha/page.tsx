'use client';

import { useFormik } from 'formik';
import { useState } from 'react';
import * as Yup from 'yup';

import { Container } from '@/components/atoms/Container';
import { FormField } from '@/components/molecules/FormField';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { passwordResetService } from '@/services/account.service';

const schema = Yup.object({
  email: Yup.string().email('E-mail inválido.').required('Obrigatório.'),
});

/**
 * Pedido de recuperação de senha (entry-point).
 *
 * Sempre mostra mensagem de sucesso após o submit — não vazamos se o e-mail
 * existe na base (mitigação simples de enumeração).
 */
export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);

  const formik = useFormik({
    initialValues: { email: '' },
    validationSchema: schema,
    onSubmit: async (values) => {
      await passwordResetService.request(values.email);
      setSent(true);
    },
  });

  return (
    <Container className="py-16 max-w-md">
      <SectionHeader
        eyebrow="Conta"
        title="Recuperar senha"
        description="Receba um link por e-mail para criar uma nova senha. Válido por 1 hora."
      />

      <Card className="mt-10">
        <CardContent className="pt-6">
          {sent ? (
            <p className="text-sm text-muted-foreground">
              Se este e-mail estiver cadastrado, você receberá um link em
              instantes. Verifique a caixa de spam se não chegar nos próximos
              minutos.
            </p>
          ) : (
            <form onSubmit={formik.handleSubmit} className="space-y-4">
              <FormField
                label="Seu e-mail"
                htmlFor="r-email"
                required
                error={formik.touched.email ? formik.errors.email : undefined}
              >
                <Input
                  id="r-email"
                  type="email"
                  {...formik.getFieldProps('email')}
                />
              </FormField>
              <Button
                type="submit"
                disabled={formik.isSubmitting}
                className="w-full"
              >
                {formik.isSubmitting ? 'Enviando…' : 'Enviar link'}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </Container>
  );
}
