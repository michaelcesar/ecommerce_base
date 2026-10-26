'use client';

import { useFormik } from 'formik';
import * as Yup from 'yup';

import { FormField } from '@/components/molecules/FormField';
import { Modal } from '@/components/molecules/Modal';
import { RichTextEditor } from '@/components/molecules/RichTextEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCreateFaq, useUpdateFaq } from '@/hooks/useAdminPages';
import { richTextHasContent } from '@/lib/rich-text';
import type { FaqInput, FaqItem } from '@/types/admin';

const schema = Yup.object({
  question: Yup.string().min(2).required('Obrigatório.'),
  answer: Yup.string().test('not-empty', 'Obrigatório.', richTextHasContent),
});

const EMPTY: FaqInput = {
  question: '',
  answer: '',
  category: '',
  position: 0,
  isActive: true,
};

/** Modal de criação/edição de pergunta do FAQ. */
export function FaqFormModal({
  open,
  onClose,
  item,
}: {
  open: boolean;
  onClose: () => void;
  item?: FaqItem | null;
}) {
  const create = useCreateFaq();
  const update = useUpdateFaq();

  const formik = useFormik<FaqInput>({
    enableReinitialize: true,
    initialValues: item
      ? {
          question: item.question,
          answer: item.answer,
          category: item.category ?? '',
          position: item.position,
          isActive: item.isActive,
        }
      : EMPTY,
    validationSchema: schema,
    onSubmit: (values) => {
      const payload: FaqInput = {
        ...values,
        category: values.category || undefined,
      };
      const onSuccess = () => onClose();
      if (item) {
        update.mutate({ id: item.id, data: payload }, { onSuccess });
      } else {
        create.mutate(payload, { onSuccess });
      }
    },
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={item ? 'Editar pergunta' : 'Nova pergunta'}
    >
      <form onSubmit={formik.handleSubmit} className="space-y-4">
        <FormField
          label="Pergunta"
          htmlFor="f-q"
          required
          error={formik.touched.question ? formik.errors.question : undefined}
        >
          <Input id="f-q" {...formik.getFieldProps('question')} />
        </FormField>
        <FormField
          label="Resposta"
          htmlFor="f-a"
          required
          error={formik.touched.answer ? formik.errors.answer : undefined}
        >
          <RichTextEditor
            value={formik.values.answer}
            onChange={(html) => void formik.setFieldValue('answer', html)}
            placeholder="Escreva a resposta…"
          />
        </FormField>
        <div className="grid grid-cols-3 gap-3">
          <FormField label="Categoria" htmlFor="f-cat">
            <Input
              id="f-cat"
              placeholder="Trocas"
              {...formik.getFieldProps('category')}
            />
          </FormField>
          <FormField label="Posição" htmlFor="f-pos">
            <Input
              id="f-pos"
              type="number"
              {...formik.getFieldProps('position')}
            />
          </FormField>
          <label className="flex items-center gap-2 self-end pb-2.5 text-sm">
            <input
              type="checkbox"
              checked={formik.values.isActive ?? true}
              onChange={(e) =>
                formik.setFieldValue('isActive', e.target.checked)
              }
            />
            Ativa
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
