'use client';

import {
  Contact,
  ImageUp,
  MapPin,
  Save,
  Share2,
  Shield,
  Store,
  Truck,
} from 'lucide-react';
import { useRef } from 'react';

import { Avatar } from '@/components/atoms/Avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { FormField } from '@/components/molecules/FormField';
import { AdminPageHeader } from '@/components/molecules/AdminPageHeader';
import { TwoFactorSetup } from '@/components/organisms/TwoFactorSetup';
import { useAdminSettings } from '@/hooks/useAdminSettings';
import { useMe, useUploadAvatar } from '@/hooks/useMe';
import {
  useBasicSettingsForm,
  useContactSettingsForm,
  useShippingSettingsForm,
  useSocialSettingsForm,
} from '@/hooks/useSettingsForms';

/** Card de segurança (2FA) — usa o `/users/me` para saber se já está ativo. */
function SecurityCard() {
  const { data } = useMe();
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Shield className="size-5 text-muted-foreground" aria-hidden="true" />
        <h2 className="text-lg">Segurança</h2>
      </div>
      <TwoFactorSetup enabled={Boolean(data?.twoFactorEnabled)} />
    </div>
  );
}

/** Skeleton para um formulário de configurações. */
function FormSkeleton() {
  return (
    <Card className="space-y-5 p-6">
      <div className="flex items-center gap-2">
        <Skeleton className="size-5" />
        <Skeleton className="h-6 w-32" />
      </div>
      <div className="space-y-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>
      <div className="flex justify-end pt-2">
        <Skeleton className="h-10 w-40" />
      </div>
    </Card>
  );
}

/**
 * Card de foto de perfil — exibe o avatar atual e envia uma nova imagem para o
 * próprio usuário do CMS via {@link useUploadAvatar}.
 */
function ProfilePhotoCard() {
  const { data } = useMe();
  const upload = useUploadAvatar();
  const inputRef = useRef<HTMLInputElement>(null);

  const handlePick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) upload.mutate(file);
    event.target.value = '';
  };

  return (
    <Card className="space-y-5 p-6">
      <div className="flex items-center gap-2">
        <ImageUp className="size-5 text-muted-foreground" aria-hidden="true" />
        <h2 className="text-lg">Foto de perfil</h2>
      </div>
      <div className="flex items-center gap-5">
        <Avatar
          src={data?.avatarUrl}
          name={data?.name ?? ''}
          className="size-20"
        />
        <div className="space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handlePick}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => inputRef.current?.click()}
            disabled={upload.isPending}
          >
            {upload.isPending ? 'Enviando…' : 'Trocar foto'}
          </Button>
          <p className="text-xs text-muted-foreground">
            JPG, PNG ou WEBP. Aparece no menu do topo.
          </p>
        </div>
      </div>
    </Card>
  );
}

/**
 * Página de configurações do CMS.
 *
 * Organizada em cartões independentes — Dados básicos, Contato, Frete,
 * Segurança e Redes sociais. Cada seção é gerenciada por um hook dedicado
 * (`useBasicSettingsForm`, `useContactSettingsForm`, etc.) que encapsula o
 * Formik, o Yup schema e a sincronização com o cache de settings.
 */
export default function ConfiguracoesPage() {
  const { isLoading } = useAdminSettings();
  const basicFormik = useBasicSettingsForm();
  const contactFormik = useContactSettingsForm();
  const shippingFormik = useShippingSettingsForm();
  const socialFormik = useSocialSettingsForm();

  if (isLoading) {
    return (
      <div className="space-y-8">
        <AdminPageHeader
          title="Configurações"
          description="Gerencie os dados institucionais da loja."
        />
        <FormSkeleton />
        <FormSkeleton />
        <FormSkeleton />
        <FormSkeleton />
      </div>
    );
  }

  const errText = (touched: boolean | undefined, error: string | undefined) =>
    touched ? error : undefined;

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Configurações"
        description="Gerencie os dados institucionais da loja."
      />

      <ProfilePhotoCard />

      <form onSubmit={basicFormik.handleSubmit}>
        <Card className="space-y-5 p-6">
          <div className="flex items-center gap-2">
            <Store
              className="size-5 text-muted-foreground"
              aria-hidden="true"
            />
            <h2 className="text-lg">Dados básicos</h2>
          </div>

          <FormField
            label="Nome da loja"
            htmlFor="store_name"
            required
            error={errText(
              basicFormik.touched.store_name,
              basicFormik.errors.store_name,
            )}
          >
            <Input
              id="store_name"
              {...basicFormik.getFieldProps('store_name')}
            />
          </FormField>

          <FormField
            label="Descrição"
            htmlFor="store_description"
            hint="Exibida no rodapé e nas metatags SEO."
            error={errText(
              basicFormik.touched.store_description,
              basicFormik.errors.store_description,
            )}
          >
            <Textarea
              id="store_description"
              {...basicFormik.getFieldProps('store_description')}
            />
          </FormField>

          <div className="flex items-center gap-2 pt-1 text-sm font-medium text-muted-foreground">
            <MapPin className="size-4" aria-hidden="true" />
            Endereço
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField
              label="CEP"
              htmlFor="zip"
              error={errText(basicFormik.touched.zip, basicFormik.errors.zip)}
            >
              <Input
                id="zip"
                placeholder="01310-100"
                {...basicFormik.getFieldProps('zip')}
              />
            </FormField>
            <FormField
              label="Estado (UF)"
              htmlFor="state"
              error={errText(
                basicFormik.touched.state,
                basicFormik.errors.state,
              )}
            >
              <Input
                id="state"
                placeholder="SP"
                maxLength={2}
                {...basicFormik.getFieldProps('state')}
              />
            </FormField>
            <FormField label="Logradouro" htmlFor="street">
              <Input
                id="street"
                placeholder="Av. Paulista"
                {...basicFormik.getFieldProps('street')}
              />
            </FormField>
            <FormField label="Número" htmlFor="number">
              <Input
                id="number"
                placeholder="1000"
                {...basicFormik.getFieldProps('number')}
              />
            </FormField>
            <FormField label="Complemento" htmlFor="complement">
              <Input
                id="complement"
                placeholder="Sala 12"
                {...basicFormik.getFieldProps('complement')}
              />
            </FormField>
            <FormField label="Bairro" htmlFor="neighborhood">
              <Input
                id="neighborhood"
                placeholder="Bela Vista"
                {...basicFormik.getFieldProps('neighborhood')}
              />
            </FormField>
            <FormField label="Cidade" htmlFor="city">
              <Input
                id="city"
                placeholder="São Paulo"
                {...basicFormik.getFieldProps('city')}
              />
            </FormField>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={basicFormik.isSubmitting || !basicFormik.isValid}
              className="gap-2"
            >
              <Save className="size-4" aria-hidden="true" />
              {basicFormik.isSubmitting ? 'Salvando…' : 'Salvar dados básicos'}
            </Button>
          </div>
        </Card>
      </form>

      <form onSubmit={contactFormik.handleSubmit}>
        <Card className="space-y-5 p-6">
          <div className="flex items-center gap-2">
            <Contact
              className="size-5 text-muted-foreground"
              aria-hidden="true"
            />
            <h2 className="text-lg">Informações de contato</h2>
          </div>

          <p className="text-sm text-muted-foreground">
            O WhatsApp recebe os pedidos montados pelos clientes na sacola.
            Informe apenas dígitos, com código do país e DDD (ex.:{' '}
            <code className="rounded bg-muted px-1 font-mono text-xs">
              5511999999999
            </code>
            ).
          </p>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField
              label="WhatsApp"
              htmlFor="whatsapp_number"
              required
              error={errText(
                contactFormik.touched.whatsapp_number,
                contactFormik.errors.whatsapp_number,
              )}
            >
              <Input
                id="whatsapp_number"
                type="tel"
                placeholder="5511999999999"
                {...contactFormik.getFieldProps('whatsapp_number')}
              />
            </FormField>
            <FormField
              label="E-mail"
              htmlFor="store_email"
              error={errText(
                contactFormik.touched.store_email,
                contactFormik.errors.store_email,
              )}
            >
              <Input
                id="store_email"
                type="email"
                placeholder="contato@example.com"
                {...contactFormik.getFieldProps('store_email')}
              />
            </FormField>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={contactFormik.isSubmitting || !contactFormik.isValid}
              className="gap-2"
            >
              <Save className="size-4" aria-hidden="true" />
              {contactFormik.isSubmitting ? 'Salvando…' : 'Salvar contato'}
            </Button>
          </div>
        </Card>
      </form>

      <form onSubmit={shippingFormik.handleSubmit}>
        <Card className="space-y-5 p-6">
          <div className="flex items-center gap-2">
            <Truck
              className="size-5 text-muted-foreground"
              aria-hidden="true"
            />
            <h2 className="text-lg">Frete</h2>
          </div>
          <p className="text-sm text-muted-foreground -mt-2">
            CEP de onde os pedidos saem (depósito/showroom). Usado para calcular
            o frete na vitrine via integração com transportadoras.
          </p>

          <FormField
            label="CEP de origem"
            htmlFor="shipping_origin_cep"
            required
            error={errText(
              shippingFormik.touched.shipping_origin_cep,
              shippingFormik.errors.shipping_origin_cep,
            )}
          >
            <Input
              id="shipping_origin_cep"
              placeholder="01310-100"
              {...shippingFormik.getFieldProps('shipping_origin_cep')}
            />
          </FormField>

          <FormField
            label="Frete grátis a partir de (R$)"
            htmlFor="shipping_free_threshold"
            hint="0 = desativado. Pedidos acima desse valor saem com frete zerado."
          >
            <Input
              id="shipping_free_threshold"
              type="number"
              min={0}
              step="0.01"
              {...shippingFormik.getFieldProps('shipping_free_threshold')}
            />
          </FormField>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={shippingFormik.isSubmitting || !shippingFormik.isValid}
              className="gap-2"
            >
              <Save className="size-4" aria-hidden="true" />
              {shippingFormik.isSubmitting ? 'Salvando…' : 'Salvar frete'}
            </Button>
          </div>
        </Card>
      </form>

      <SecurityCard />

      <form onSubmit={socialFormik.handleSubmit}>
        <Card className="space-y-5 p-6">
          <div className="flex items-center gap-2">
            <Share2
              className="size-5 text-muted-foreground"
              aria-hidden="true"
            />
            <h2 className="text-lg">Redes sociais</h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField
              label="Instagram"
              htmlFor="instagram"
              error={errText(
                socialFormik.touched.instagram,
                socialFormik.errors.instagram,
              )}
            >
              <Input
                id="instagram"
                type="url"
                placeholder="https://instagram.com/seuusuario"
                {...socialFormik.getFieldProps('instagram')}
              />
            </FormField>
            <FormField
              label="Facebook"
              htmlFor="facebook"
              error={errText(
                socialFormik.touched.facebook,
                socialFormik.errors.facebook,
              )}
            >
              <Input
                id="facebook"
                type="url"
                placeholder="https://facebook.com/suapagina"
                {...socialFormik.getFieldProps('facebook')}
              />
            </FormField>
            <FormField
              label="Twitter / X"
              htmlFor="twitter"
              error={errText(
                socialFormik.touched.twitter,
                socialFormik.errors.twitter,
              )}
            >
              <Input
                id="twitter"
                type="url"
                placeholder="https://twitter.com/seuusuario"
                {...socialFormik.getFieldProps('twitter')}
              />
            </FormField>
            <FormField
              label="TikTok"
              htmlFor="tiktok"
              error={errText(
                socialFormik.touched.tiktok,
                socialFormik.errors.tiktok,
              )}
            >
              <Input
                id="tiktok"
                type="url"
                placeholder="https://tiktok.com/@seuusuario"
                {...socialFormik.getFieldProps('tiktok')}
              />
            </FormField>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={socialFormik.isSubmitting || !socialFormik.isValid}
              className="gap-2"
            >
              <Save className="size-4" aria-hidden="true" />
              {socialFormik.isSubmitting ? 'Salvando…' : 'Salvar redes sociais'}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
