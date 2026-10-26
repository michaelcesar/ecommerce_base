'use client';

import { useFormik } from 'formik';
import {
  Bookmark,
  Building2,
  Hash,
  Home,
  MapPin,
  MapPinned,
  Map,
  PlusSquare,
  User,
} from 'lucide-react';
import * as Yup from 'yup';

import { FormField } from '@/components/molecules/FormField';
import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCreateAddress, useUpdateAddress } from '@/hooks/useAddresses';
import { useViaCep } from '@/hooks/useViaCep';
import type { AddressInput, CustomerAddress } from '@/types/admin';

const schema = Yup.object({
  recipient: Yup.string().min(2).required('Obrigatório.'),
  zip: Yup.string()
    .matches(/^\d{5}-?\d{3}$/, 'CEP inválido.')
    .required('Obrigatório.'),
  street: Yup.string().min(2).required('Obrigatório.'),
  number: Yup.string().required('Obrigatório.'),
  neighborhood: Yup.string().required('Obrigatório.'),
  city: Yup.string().required('Obrigatório.'),
  state: Yup.string().length(2, 'Use a sigla.').required('Obrigatório.'),
});

const EMPTY: AddressInput = {
  label: '',
  recipient: '',
  zip: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
  isDefault: false,
};

interface AddressFormModalProps {
  open: boolean;
  onClose: () => void;
  /** Endereço em edição; omitir para criação. */
  address?: CustomerAddress | null;
}

/**
 * Modal de criação/edição de endereço do cliente.
 *
 * Extraído de [`/minha-conta/enderecos/page.tsx`] para reduzir a page e
 * permitir reuso futuro (ex.: cadastro de endereço no checkout). Persiste
 * via {@link useCreateAddress}/{@link useUpdateAddress}, que cuidam de
 * invalidação e toast.
 */
export function AddressFormModal({
  open,
  onClose,
  address,
}: AddressFormModalProps) {
  const create = useCreateAddress();
  const update = useUpdateAddress();
  const cep = useViaCep();

  const formik = useFormik<AddressInput>({
    enableReinitialize: true,
    initialValues: address
      ? {
          label: address.label ?? '',
          recipient: address.recipient,
          zip: address.zip,
          street: address.street,
          number: address.number,
          complement: address.complement ?? '',
          neighborhood: address.neighborhood,
          city: address.city,
          state: address.state,
          isDefault: address.isDefault,
        }
      : EMPTY,
    validationSchema: schema,
    onSubmit: (values) => {
      const payload: AddressInput = {
        ...values,
        label: values.label || undefined,
        complement: values.complement || undefined,
      };
      const onSuccess = () => onClose();
      if (address) {
        update.mutate({ id: address.id, data: payload }, { onSuccess });
      } else {
        create.mutate(payload, { onSuccess });
      }
    },
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={address ? 'Editar endereço' : 'Novo endereço'}
    >
      <form onSubmit={formik.handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Apelido" htmlFor="a-label" hint="Casa, trabalho…">
            <Input
              id="a-label"
              leftIcon={<Bookmark />}
              {...formik.getFieldProps('label')}
            />
          </FormField>
          <FormField
            label="Destinatário"
            htmlFor="a-recipient"
            required
            error={
              formik.touched.recipient ? formik.errors.recipient : undefined
            }
          >
            <Input
              id="a-recipient"
              leftIcon={<User />}
              {...formik.getFieldProps('recipient')}
            />
          </FormField>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <FormField
            label="CEP"
            htmlFor="a-zip"
            required
            hint={cep.loading ? 'Buscando…' : undefined}
            error={formik.touched.zip ? formik.errors.zip : undefined}
          >
            <Input
              id="a-zip"
              leftIcon={<MapPin />}
              {...formik.getFieldProps('zip')}
              onBlur={async (event) => {
                formik.handleBlur(event);
                const data = await cep.lookup(event.target.value);
                if (!data) return;
                void formik.setValues({
                  ...formik.values,
                  street: formik.values.street || data.street,
                  neighborhood: formik.values.neighborhood || data.neighborhood,
                  city: formik.values.city || data.city,
                  state: formik.values.state || data.state,
                });
              }}
            />
          </FormField>
          <FormField
            label="Cidade"
            htmlFor="a-city"
            required
            error={formik.touched.city ? formik.errors.city : undefined}
          >
            <Input
              id="a-city"
              leftIcon={<Building2 />}
              {...formik.getFieldProps('city')}
            />
          </FormField>
          <FormField
            label="UF"
            htmlFor="a-state"
            required
            error={formik.touched.state ? formik.errors.state : undefined}
          >
            <Input
              id="a-state"
              maxLength={2}
              leftIcon={<MapPinned />}
              {...formik.getFieldProps('state')}
            />
          </FormField>
        </div>
        <FormField
          label="Rua"
          htmlFor="a-street"
          required
          error={formik.touched.street ? formik.errors.street : undefined}
        >
          <Input
            id="a-street"
            leftIcon={<Home />}
            {...formik.getFieldProps('street')}
          />
        </FormField>
        <div className="grid grid-cols-3 gap-3">
          <FormField
            label="Número"
            htmlFor="a-number"
            required
            error={formik.touched.number ? formik.errors.number : undefined}
          >
            <Input
              id="a-number"
              leftIcon={<Hash />}
              {...formik.getFieldProps('number')}
            />
          </FormField>
          <FormField label="Complemento" htmlFor="a-complement">
            <Input
              id="a-complement"
              leftIcon={<PlusSquare />}
              {...formik.getFieldProps('complement')}
            />
          </FormField>
          <FormField
            label="Bairro"
            htmlFor="a-neighborhood"
            required
            error={
              formik.touched.neighborhood
                ? formik.errors.neighborhood
                : undefined
            }
          >
            <Input
              id="a-neighborhood"
              leftIcon={<Map />}
              {...formik.getFieldProps('neighborhood')}
            />
          </FormField>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={formik.values.isDefault ?? false}
            onChange={(e) =>
              formik.setFieldValue('isDefault', e.target.checked)
            }
          />
          Usar como endereço padrão
        </label>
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
