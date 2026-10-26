'use client';

import { useFormik } from 'formik';
import { Link2, Type } from 'lucide-react';
import { useEffect } from 'react';
import * as Yup from 'yup';

import { FormField } from '@/components/molecules/FormField';
import { ImageUploadField } from '@/components/molecules/ImageUploadField';
import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useCreateBanner, useUpdateBanner } from '@/hooks/useAdminBanners';
import type { Banner } from '@/types/admin';

/** Tamanho máximo da descrição do destaque (apenas referência interna). */
const SUBTITLE_MAX = 64;

/** Esquema Yup do formulário de destaque. */
const schema = Yup.object({
  imageUrl: Yup.string().required('Envie a imagem do destaque (desktop).'),
  title: Yup.string().optional(),
  subtitle: Yup.string()
    .max(SUBTITLE_MAX, `Máximo de ${SUBTITLE_MAX} caracteres.`)
    .optional(),
});

/**
 * Modal de criação/edição de destaque (banner promocional da home).
 *
 * O destaque agora é puramente visual: três uploads (desktop obrigatório,
 * tablet e mobile opcionais), um link de destino opcional e o switch
 * ativo/inativo. A ordem entre destaques é definida por arrastar-e-soltar na
 * listagem — não há campo de posição aqui.
 *
 * @param props.open - Visibilidade do modal.
 * @param props.onClose - Fecha o modal.
 * @param props.banner - Destaque em edição (ou indefinido para criação).
 */
export function BannerFormModal({
  open,
  onClose,
  banner,
}: {
  open: boolean;
  onClose: () => void;
  banner?: Banner;
}) {
  const create = useCreateBanner();
  const update = useUpdateBanner();

  const formik = useFormik({
    initialValues: {
      title: '',
      subtitle: '',
      imageUrl: '',
      tabletImageUrl: '',
      mobileImageUrl: '',
      linkUrl: '',
      isActive: true,
    },
    validationSchema: schema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: (values) => {
      const payload = {
        title: values.title || undefined,
        subtitle: values.subtitle || undefined,
        imageUrl: values.imageUrl,
        tabletImageUrl: values.tabletImageUrl || undefined,
        mobileImageUrl: values.mobileImageUrl || undefined,
        linkUrl: values.linkUrl || undefined,
        isActive: values.isActive,
      };
      const onSuccess = () => onClose();
      if (banner) {
        update.mutate({ id: banner.id, data: payload }, { onSuccess });
      } else {
        create.mutate(payload, { onSuccess });
      }
    },
  });

  useEffect(() => {
    if (open) {
      void formik.resetForm({
        values: {
          title: banner?.title ?? '',
          subtitle: banner?.subtitle ?? '',
          imageUrl: banner?.imageUrl ?? '',
          tabletImageUrl: banner?.tabletImageUrl ?? '',
          mobileImageUrl: banner?.mobileImageUrl ?? '',
          linkUrl: banner?.linkUrl ?? '',
          isActive: banner?.isActive ?? true,
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, banner]);

  const submitting = create.isPending || update.isPending;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={banner ? 'Editar destaque' : 'Novo destaque'}
      className="max-w-2xl"
    >
      <form onSubmit={formik.handleSubmit} className="space-y-5">
        <FormField
          label="Nome"
          htmlFor="b-name"
          hint="Usado apenas no painel — não aparece na vitrine."
          error={formik.touched.title ? formik.errors.title : undefined}
        >
          <Input
            id="b-name"
            placeholder="Banner principal"
            leftIcon={<Type />}
            {...formik.getFieldProps('title')}
          />
        </FormField>

        <FormField
          label="Descrição"
          htmlFor="b-desc"
          hint={`Até ${SUBTITLE_MAX} caracteres · ${formik.values.subtitle.length}/${SUBTITLE_MAX}`}
          error={formik.touched.subtitle ? formik.errors.subtitle : undefined}
        >
          <Textarea
            id="b-desc"
            rows={2}
            maxLength={SUBTITLE_MAX}
            placeholder="Notas internas sobre este destaque."
            {...formik.getFieldProps('subtitle')}
          />
        </FormField>

        <FormField
          label="Imagem desktop"
          required
          hint="3840 × 1200 px · banner ocupa 600 px de altura no desktop."
          error={formik.touched.imageUrl ? formik.errors.imageUrl : undefined}
        >
          <ImageUploadField
            aspect="landscape"
            fullWidth
            value={formik.values.imageUrl || undefined}
            onChange={(url) => void formik.setFieldValue('imageUrl', url ?? '')}
          />
        </FormField>

        <FormField
          label="Imagem tablet"
          hint="Opcional · 2048 × 1000 px (500 px de altura). Sem ela, usa-se a desktop."
        >
          <ImageUploadField
            aspect="landscape"
            fullWidth
            value={formik.values.tabletImageUrl || undefined}
            onChange={(url) =>
              void formik.setFieldValue('tabletImageUrl', url ?? '')
            }
          />
        </FormField>

        <FormField
          label="Imagem mobile"
          hint="Opcional · 600 × 1000 px · altura automática (proporção 3:5). Sem ela, cai para tablet/desktop."
        >
          <ImageUploadField
            aspect="landscape"
            fullWidth
            value={formik.values.mobileImageUrl || undefined}
            onChange={(url) =>
              void formik.setFieldValue('mobileImageUrl', url ?? '')
            }
          />
        </FormField>

        <FormField
          label="Link de destino"
          htmlFor="b-link"
          hint="Opcional · caminho interno (ex.: /produtos?collection=verao) ou URL."
        >
          <Input
            id="b-link"
            placeholder="/produtos?collection=…"
            leftIcon={<Link2 />}
            {...formik.getFieldProps('linkUrl')}
          />
        </FormField>

        <div className="flex items-center gap-3">
          <Switch
            id="b-active"
            checked={formik.values.isActive}
            onCheckedChange={(val) =>
              void formik.setFieldValue('isActive', val)
            }
          />
          <label htmlFor="b-active" className="text-sm">
            Destaque ativo
          </label>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={submitting || !formik.values.imageUrl}
          >
            {submitting ? 'Salvando…' : 'Salvar'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
