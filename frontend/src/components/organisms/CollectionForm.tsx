'use client';

import { useFormik } from 'formik';
import { Layers, Link2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as Yup from 'yup';

import { FormField } from '@/components/molecules/FormField';
import { ImageUploadField } from '@/components/molecules/ImageUploadField';
import { RichTextEditor } from '@/components/molecules/RichTextEditor';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  useCreateCollection,
  useUpdateCollection,
} from '@/hooks/useAdminCollections';
import { richTextHasContent } from '@/lib/rich-text';
import type { Collection } from '@/types/catalog';

/** Esquema Yup do formulário de coleção. */
const schema = Yup.object({
  name: Yup.string()
    .min(2, 'Informe ao menos 2 caracteres.')
    .required('Defina o nome da coleção.'),
  slug: Yup.string().optional(),
  description: Yup.string().optional(),
  bannerUrl: Yup.string().test(
    'url-or-empty',
    'URL de banner inválida.',
    (value) => {
      if (!value) return true;
      try {
        new URL(value);
        return true;
      } catch {
        return false;
      }
    },
  ),
  isFeatured: Yup.boolean().required(),
});

/**
 * Formulário de criação/edição de coleção em tela cheia.
 *
 * Layout em duas colunas: cartão principal (esquerda, 80%) com nome, slug,
 * descrição rica e destaque na vitrine; cartão lateral (direita, 20%) com o
 * banner — o aspecto portrait acompanha o tamanho real exibido na vitrine.
 * Ao criar, redireciona para a listagem; ao editar, fica na mesma URL.
 *
 * @param props.collection - Coleção em edição (ou indefinida para criação).
 */
export function CollectionForm({ collection }: { collection?: Collection }) {
  const router = useRouter();
  const create = useCreateCollection();
  const update = useUpdateCollection();

  const formik = useFormik({
    initialValues: {
      name: collection?.name ?? '',
      slug: collection?.slug ?? '',
      description: collection?.description ?? '',
      bannerUrl: collection?.bannerUrl ?? '',
      isFeatured: collection?.isFeatured ?? false,
    },
    validationSchema: schema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: (values) => {
      const payload = {
        name: values.name,
        slug: values.slug || undefined,
        description: richTextHasContent(values.description)
          ? values.description
          : undefined,
        bannerUrl: values.bannerUrl || undefined,
        isFeatured: values.isFeatured,
      };
      if (collection) {
        update.mutate({ id: collection.id, data: payload });
      } else {
        create.mutate(payload, {
          onSuccess: () => router.push('/admin/colecoes'),
        });
      }
    },
  });

  const submitting = create.isPending || update.isPending;
  const err = (field: keyof typeof formik.values) =>
    formik.touched[field]
      ? (formik.errors[field] as string | undefined)
      : undefined;

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_minmax(0,20%)]">
        <Card className="space-y-5 p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField
              label="Nome"
              htmlFor="col-name"
              required
              error={err('name')}
            >
              <Input
                id="col-name"
                placeholder="Essentials"
                leftIcon={<Layers />}
                {...formik.getFieldProps('name')}
              />
            </FormField>

            <FormField
              label="Slug"
              htmlFor="col-slug"
              hint="Caso não defina, será gerado automaticamente a partir do nome."
            >
              <Input
                id="col-slug"
                placeholder="essentials"
                leftIcon={<Link2 />}
                {...formik.getFieldProps('slug')}
              />
            </FormField>
          </div>

          <FormField
            label="Descrição"
            htmlFor="col-desc"
            error={err('description')}
          >
            <RichTextEditor
              value={formik.values.description}
              onChange={(html) =>
                void formik.setFieldValue('description', html)
              }
              placeholder="Apresente a coleção (mood, ocasião, destaques)…"
            />
          </FormField>

          <div className="flex items-center gap-3">
            <Switch
              id="col-featured"
              checked={formik.values.isFeatured}
              onCheckedChange={(val) =>
                void formik.setFieldValue('isFeatured', val)
              }
            />
            <label htmlFor="col-featured" className="text-sm">
              Destacar na vitrine
            </label>
          </div>
        </Card>

        <Card className="space-y-3 p-4">
          <div>
            <p className="text-sm font-medium">Banner</p>
            <p className="text-xs text-muted-foreground">
              Imagem de destaque da coleção.
            </p>
          </div>
          <ImageUploadField
            aspect="portrait"
            fullWidth
            value={formik.values.bannerUrl || undefined}
            onChange={(url) =>
              void formik.setFieldValue('bannerUrl', url ?? '')
            }
          />
        </Card>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancelar
        </Button>
        <Button type="submit" disabled={submitting || !formik.isValid}>
          {submitting
            ? 'Salvando…'
            : collection
              ? 'Salvar alterações'
              : 'Criar coleção'}
        </Button>
      </div>
    </form>
  );
}

/**
 * Skeleton fiel ao {@link CollectionForm}, usado enquanto a coleção carrega
 * na tela de edição.
 */
export function CollectionFormSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_minmax(0,20%)]">
        <Card className="space-y-5 p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-6 w-40" />
        </Card>
        <Card className="space-y-3 p-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="aspect-[832/1479] w-full" />
        </Card>
      </div>
    </div>
  );
}
