'use client';

import { useFormik } from 'formik';
import * as Yup from 'yup';

import { FormField } from '@/components/molecules/FormField';
import { Modal } from '@/components/molecules/Modal';
import { RichTextEditor } from '@/components/molecules/RichTextEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useCreatePage, useUpdatePage } from '@/hooks/useAdminPages';
import { richTextHasContent } from '@/lib/rich-text';
import type {
  InstitutionalPage,
  PageFooterGroup,
  PageInput,
} from '@/types/admin';

const schema = Yup.object({
  slug: Yup.string()
    .matches(/^[a-z0-9-]+$/, 'Só letras minúsculas, números e hífens.')
    .required('Obrigatório.'),
  title: Yup.string().min(2).required('Obrigatório.'),
  content: Yup.string().test('not-empty', 'Obrigatório.', richTextHasContent),
});

interface PageFormValues {
  slug: string;
  title: string;
  content: string;
  isPublished: boolean;
  footerGroup: PageFooterGroup;
}

/**
 * Modal de criação/edição de página institucional (CMS).
 *
 * O conteúdo é editado em texto rico (negrito, títulos, listas) e persistido
 * como HTML. O bloco do rodapé é definido na criação (via {@link
 * defaultFooterGroup}) e a ordem dentro do bloco é ajustada por arraste na
 * listagem — por isso não há campos de grupo nem de posição aqui.
 *
 * @param props.open - Visibilidade do modal.
 * @param props.onClose - Notifica o fechamento.
 * @param props.page - Página em edição; ausente para criação.
 * @param props.defaultFooterGroup - Bloco do rodapé atribuído na criação.
 */
export function PageFormModal({
  open,
  onClose,
  page,
  defaultFooterGroup = 'INSTITUTIONAL',
}: {
  open: boolean;
  onClose: () => void;
  page?: InstitutionalPage | null;
  defaultFooterGroup?: PageFooterGroup;
}) {
  const create = useCreatePage();
  const update = useUpdatePage();

  const formik = useFormik<PageFormValues>({
    enableReinitialize: true,
    initialValues: page
      ? {
          slug: page.slug,
          title: page.title,
          content: page.content,
          isPublished: page.isPublished,
          footerGroup: page.footerGroup,
        }
      : {
          slug: '',
          title: '',
          content: '',
          isPublished: false,
          footerGroup: defaultFooterGroup,
        },
    validationSchema: schema,
    onSubmit: (values) => {
      const payload: PageInput = {
        slug: values.slug,
        title: values.title,
        content: values.content,
        isPublished: values.isPublished,
        footerGroup: values.footerGroup,
      };
      const onSuccess = () => onClose();
      if (page) {
        update.mutate({ id: page.id, data: payload }, { onSuccess });
      } else {
        create.mutate(payload, { onSuccess });
      }
    },
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={page ? 'Editar página' : 'Nova página'}
      className="max-w-2xl"
    >
      <form onSubmit={formik.handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <FormField
            label="Título"
            htmlFor="p-title"
            required
            error={formik.touched.title ? formik.errors.title : undefined}
          >
            <Input id="p-title" {...formik.getFieldProps('title')} />
          </FormField>
          <FormField
            label="Slug"
            htmlFor="p-slug"
            required
            hint="ex.: sobre, trocas, contato"
            error={formik.touched.slug ? formik.errors.slug : undefined}
          >
            <Input id="p-slug" {...formik.getFieldProps('slug')} />
          </FormField>
        </div>

        <FormField
          label="Conteúdo"
          htmlFor="p-content"
          required
          error={formik.touched.content ? formik.errors.content : undefined}
        >
          <RichTextEditor
            value={formik.values.content}
            onChange={(html) => formik.setFieldValue('content', html)}
          />
        </FormField>

        <div className="flex items-center gap-3">
          <Switch
            id="p-published"
            checked={formik.values.isPublished}
            onCheckedChange={(val) =>
              void formik.setFieldValue('isPublished', val)
            }
          />
          <label htmlFor="p-published" className="text-sm">
            {formik.values.isPublished ? 'Publicada' : 'Rascunho'}
          </label>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={create.isPending || update.isPending}>
            Salvar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
