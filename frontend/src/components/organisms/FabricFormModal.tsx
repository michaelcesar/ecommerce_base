'use client';

import { useFormik } from 'formik';
import { Shirt } from 'lucide-react';
import { useEffect } from 'react';
import * as Yup from 'yup';

import { FormField } from '@/components/molecules/FormField';
import { Modal } from '@/components/molecules/Modal';
import { RichTextEditor } from '@/components/molecules/RichTextEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCreateFabric, useUpdateFabric } from '@/hooks/useAdminFabrics';
import { richTextHasContent } from '@/lib/rich-text';
import type { Fabric, FabricInput } from '@/types/admin';

const schema = Yup.object({
  name: Yup.string()
    .min(2, 'O tecido precisa ter pelo menos 2 caracteres.')
    .required('Informe o nome do tecido.'),
  description: Yup.string().optional(),
});

/**
 * Modal de criação/edição de um tipo de tecido.
 *
 * `description` usa o {@link RichTextEditor} — mesmo formato rico das
 * demais descrições do CMS (produto, categoria, coleção). A unicidade do
 * nome é validada no backend e o 409 propagado para toast.
 *
 * @param props.open    - Visibilidade do modal.
 * @param props.onClose - Fecha o modal.
 * @param props.fabric  - Tecido em edição (omitir para criação).
 */
export function FabricFormModal({
  open,
  onClose,
  fabric,
}: {
  open: boolean;
  onClose: () => void;
  fabric?: Fabric;
}) {
  const create = useCreateFabric();
  const update = useUpdateFabric();

  const formik = useFormik({
    initialValues: { name: '', description: '' },
    validationSchema: schema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: (values) => {
      const payload: FabricInput = {
        name: values.name.trim(),
        description: richTextHasContent(values.description)
          ? values.description
          : undefined,
      };
      const onSuccess = () => onClose();
      if (fabric) {
        update.mutate({ id: fabric.id, data: payload }, { onSuccess });
      } else {
        create.mutate(payload, { onSuccess });
      }
    },
  });

  useEffect(() => {
    if (open) {
      void formik.resetForm({
        values: {
          name: fabric?.name ?? '',
          description: fabric?.description ?? '',
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, fabric]);

  const submitting = create.isPending || update.isPending;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={fabric ? 'Editar tecido' : 'Novo tecido'}
    >
      <form onSubmit={formik.handleSubmit} className="space-y-5">
        <FormField
          label="Nome"
          htmlFor="f-name"
          required
          error={formik.touched.name ? formik.errors.name : undefined}
        >
          <Input
            id="f-name"
            placeholder="Algodão"
            leftIcon={<Shirt />}
            {...formik.getFieldProps('name')}
          />
        </FormField>

        <FormField
          label="Descrição"
          htmlFor="f-desc"
          error={
            formik.touched.description ? formik.errors.description : undefined
          }
        >
          <RichTextEditor
            value={formik.values.description}
            onChange={(html) => void formik.setFieldValue('description', html)}
            placeholder="Descreva o tecido (composição, toque, aplicação)…"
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
