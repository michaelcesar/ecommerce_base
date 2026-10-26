'use client';

import { useFormik } from 'formik';
import { Building2 } from 'lucide-react';
import { useEffect } from 'react';
import * as Yup from 'yup';

import { FormField } from '@/components/molecules/FormField';
import { Modal } from '@/components/molecules/Modal';
import { RichTextEditor } from '@/components/molecules/RichTextEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCreateBrand, useUpdateBrand } from '@/hooks/useAdminBrands';
import { richTextHasContent } from '@/lib/rich-text';
import type { Brand } from '@/types/admin';

const schema = Yup.object({
  name: Yup.string()
    .min(2, 'A marca precisa ter pelo menos 2 caracteres.')
    .required('Informe o nome da marca.'),
  description: Yup.string().optional(),
});

/**
 * Modal de criação/edição de marca.
 *
 * `description` usa o {@link RichTextEditor} — mesmo formato de texto rico
 * das descrições de produto/categoria/coleção, persistido como HTML. A
 * unicidade do nome é validada no backend e o 409 propagado para toast via
 * {@link useCreateBrand}.
 */
export function BrandFormModal({
  open,
  onClose,
  brand,
}: {
  open: boolean;
  onClose: () => void;
  brand?: Brand;
}) {
  const create = useCreateBrand();
  const update = useUpdateBrand();

  const formik = useFormik({
    initialValues: { name: '', description: '' },
    validationSchema: schema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: (values) => {
      const payload = {
        name: values.name.trim(),
        description: richTextHasContent(values.description)
          ? values.description
          : undefined,
      };
      const onSuccess = () => onClose();
      if (brand) {
        update.mutate({ id: brand.id, data: payload }, { onSuccess });
      } else {
        create.mutate(payload, { onSuccess });
      }
    },
  });

  useEffect(() => {
    if (open) {
      void formik.resetForm({
        values: {
          name: brand?.name ?? '',
          description: brand?.description ?? '',
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, brand]);

  const submitting = create.isPending || update.isPending;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={brand ? 'Editar marca' : 'Nova marca'}
    >
      <form onSubmit={formik.handleSubmit} className="space-y-5">
        <FormField
          label="Nome"
          htmlFor="b-name"
          required
          error={formik.touched.name ? formik.errors.name : undefined}
        >
          <Input
            id="b-name"
            placeholder="Marca Exemplo"
            leftIcon={<Building2 />}
            {...formik.getFieldProps('name')}
          />
        </FormField>

        <FormField
          label="Descrição"
          htmlFor="b-desc"
          error={
            formik.touched.description ? formik.errors.description : undefined
          }
        >
          <RichTextEditor
            value={formik.values.description}
            onChange={(html) => void formik.setFieldValue('description', html)}
            placeholder="Conte sobre a marca…"
          />
        </FormField>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={submitting || !formik.isValid}>
            {submitting ? 'Salvando…' : 'Salvar'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
