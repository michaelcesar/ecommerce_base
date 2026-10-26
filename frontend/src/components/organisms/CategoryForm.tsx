'use client';

import { useFormik } from 'formik';
import { FolderTree, Link2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as Yup from 'yup';

import { FormField } from '@/components/molecules/FormField';
import { ImageUploadField } from '@/components/molecules/ImageUploadField';
import { RichTextEditor } from '@/components/molecules/RichTextEditor';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useCreateCategory,
  useUpdateCategory,
} from '@/hooks/useAdminCategories';
import { richTextHasContent, richTextToPlainText } from '@/lib/rich-text';
import type { Category } from '@/types/catalog';

/** Esquema Yup do formulário de categoria. */
const schema = Yup.object({
  name: Yup.string()
    .min(2, 'Informe ao menos 2 caracteres.')
    .required('Defina o nome da categoria.'),
  slug: Yup.string().optional(),
  description: Yup.string()
    .optional()
    .test('min-length', 'Mínimo de 64 caracteres.', (value) => {
      const text = richTextToPlainText(value ?? '');
      return text.length === 0 || text.length >= 64;
    }),
  bannerUrl: Yup.string().optional(),
});

/**
 * Formulário de criação/edição de categoria em tela cheia.
 *
 * Layout em duas colunas: cartão principal (esquerda, 80%) com nome, slug e
 * descrição; cartão lateral (direita, 20%) com o banner vertical — o aspecto
 * portrait acompanha o tamanho real do banner exibido na vitrine de
 * categorias. Ao criar, redireciona para a listagem; ao editar, fica na URL.
 *
 * @param props.category - Categoria em edição (ou indefinida para criação).
 */
export function CategoryForm({ category }: { category?: Category }) {
  const router = useRouter();
  const create = useCreateCategory();
  const update = useUpdateCategory();

  const formik = useFormik({
    initialValues: {
      name: category?.name ?? '',
      slug: category?.slug ?? '',
      description: category?.description ?? '',
      bannerUrl: category?.bannerUrl ?? '',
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
      };
      if (category) {
        update.mutate({ id: category.id, data: payload });
      } else {
        create.mutate(payload, {
          onSuccess: () => router.push('/admin/categorias'),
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
              htmlFor="cat-name"
              required
              error={err('name')}
            >
              <Input
                id="cat-name"
                placeholder="Camisas"
                leftIcon={<FolderTree />}
                {...formik.getFieldProps('name')}
              />
            </FormField>

            <FormField
              label="Slug"
              htmlFor="cat-slug"
              hint="Caso não defina, será gerado automaticamente a partir do nome."
            >
              <Input
                id="cat-slug"
                placeholder="camisas"
                leftIcon={<Link2 />}
                {...formik.getFieldProps('slug')}
              />
            </FormField>
          </div>

          <FormField
            label="Descrição"
            htmlFor="cat-desc"
            error={err('description')}
          >
            <RichTextEditor
              value={formik.values.description}
              onChange={(html) =>
                void formik.setFieldValue('description', html)
              }
              placeholder="Descreva a categoria…"
            />
          </FormField>
        </Card>

        <Card className="space-y-3 p-4">
          <div>
            <p className="text-sm font-medium">Banner vertical</p>
            <p className="text-xs text-muted-foreground">
              832 × 1479 px · exibido na vitrine.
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
            : category
              ? 'Salvar alterações'
              : 'Criar categoria'}
        </Button>
      </div>
    </form>
  );
}

/**
 * Skeleton fiel ao {@link CategoryForm}, usado enquanto a categoria carrega
 * na tela de edição.
 */
export function CategoryFormSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_minmax(0,20%)]">
        <Card className="space-y-5 p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </Card>
        <Card className="space-y-3 p-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="aspect-[832/1479] w-full" />
        </Card>
      </div>
    </div>
  );
}
