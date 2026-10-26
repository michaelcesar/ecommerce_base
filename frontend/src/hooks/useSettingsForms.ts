'use client';

import { useFormik } from 'formik';
import { useEffect } from 'react';
import * as Yup from 'yup';

import { useAdminSettings, useUpsertSetting } from './useAdminSettings';
import type { Setting } from '@/types/admin';

function pickString(settings: Setting[], key: string, fallback = ''): string {
  const found = settings.find((s) => s.key === key);
  return typeof found?.value === 'string' ? found.value : fallback;
}

function pickObject(settings: Setting[], key: string): Record<string, string> {
  const found = settings.find((s) => s.key === key);
  return found?.value && typeof found.value === 'object'
    ? (found.value as Record<string, string>)
    : {};
}

function urlOrEmpty(msg: string) {
  return Yup.string().test('url-or-empty', msg, (value) => {
    if (!value) return true;
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  });
}

const basicSchema = Yup.object({
  store_name: Yup.string()
    .min(2, 'Informe ao menos 2 caracteres.')
    .required('Obrigatório.'),
  store_description: Yup.string().optional(),
  zip: Yup.string()
    .matches(/^\d{5}-?\d{3}$|^$/, 'CEP inválido (ex.: 01310-100).')
    .optional(),
  street: Yup.string().optional(),
  number: Yup.string().optional(),
  complement: Yup.string().optional(),
  neighborhood: Yup.string().optional(),
  city: Yup.string().optional(),
  state: Yup.string().max(2, 'Use a sigla (ex.: SP).').optional(),
});

const contactSchema = Yup.object({
  whatsapp_number: Yup.string()
    .matches(
      /^\d{10,15}$/,
      'Informe apenas dígitos (10–15), com DDI. Ex.: 5511999999999.',
    )
    .required('Obrigatório.'),
  store_email: Yup.string().email('E-mail inválido.').optional(),
});

const shippingSchema = Yup.object({
  shipping_origin_cep: Yup.string()
    .matches(/^\d{5}-?\d{3}$/, 'CEP inválido (ex.: 01310-100).')
    .required('Obrigatório para calcular frete.'),
  shipping_free_threshold: Yup.number().min(0).nullable(),
});

const socialSchema = Yup.object({
  instagram: urlOrEmpty('URL inválida.'),
  facebook: urlOrEmpty('URL inválida.'),
  twitter: urlOrEmpty('URL inválida.'),
  tiktok: urlOrEmpty('URL inválida.'),
});

/**
 * Formulário Formik para dados básicos (nome, descrição e endereço).
 *
 * Popula os valores automaticamente quando as configurações são carregadas e
 * persiste cada chave individualmente via {@link useUpsertSetting}.
 */
export function useBasicSettingsForm() {
  const { data: settings } = useAdminSettings();
  const upsert = useUpsertSetting();

  const formik = useFormik({
    initialValues: {
      store_name: '',
      store_description: '',
      zip: '',
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: '',
      state: '',
    },
    validationSchema: basicSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values) => {
      await Promise.all([
        upsert.mutateAsync({ key: 'store_name', value: values.store_name }),
        upsert.mutateAsync({
          key: 'store_description',
          value: values.store_description,
        }),
        upsert.mutateAsync({
          key: 'store_address',
          value: {
            zip: values.zip,
            street: values.street,
            number: values.number,
            complement: values.complement,
            neighborhood: values.neighborhood,
            city: values.city,
            state: values.state,
          },
        }),
      ]);
    },
  });

  useEffect(() => {
    if (!settings) return;
    const address = pickObject(settings, 'store_address');
    void formik.setValues({
      store_name: pickString(settings, 'store_name', 'E-commerce'),
      store_description: pickString(settings, 'store_description'),
      zip: address.zip ?? '',
      street: address.street ?? '',
      number: address.number ?? '',
      complement: address.complement ?? '',
      neighborhood: address.neighborhood ?? '',
      city: address.city ?? '',
      state: address.state ?? '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  return formik;
}

/**
 * Formulário Formik para informações de contato (WhatsApp e e-mail da loja).
 */
export function useContactSettingsForm() {
  const { data: settings } = useAdminSettings();
  const upsert = useUpsertSetting();

  const formik = useFormik({
    initialValues: { whatsapp_number: '', store_email: '' },
    validationSchema: contactSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values) => {
      await Promise.all([
        upsert.mutateAsync({
          key: 'whatsapp_number',
          value: values.whatsapp_number,
        }),
        upsert.mutateAsync({ key: 'store_email', value: values.store_email }),
      ]);
    },
  });

  useEffect(() => {
    if (!settings) return;
    void formik.setValues({
      whatsapp_number: pickString(settings, 'whatsapp_number'),
      store_email: pickString(settings, 'store_email'),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  return formik;
}

/**
 * Formulário Formik para configurações de frete (CEP de origem e limite de
 * frete grátis).
 */
export function useShippingSettingsForm() {
  const { data: settings } = useAdminSettings();
  const upsert = useUpsertSetting();

  const formik = useFormik({
    initialValues: { shipping_origin_cep: '', shipping_free_threshold: 0 },
    validationSchema: shippingSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values) => {
      await Promise.all([
        upsert.mutateAsync({
          key: 'shipping_origin_cep',
          value: values.shipping_origin_cep,
        }),
        upsert.mutateAsync({
          key: 'shipping_free_threshold',
          value: Number(values.shipping_free_threshold) || 0,
        }),
      ]);
    },
  });

  useEffect(() => {
    if (!settings) return;
    const raw = settings.find((s) => s.key === 'shipping_free_threshold');
    const threshold =
      typeof raw?.value === 'number' ? raw.value : Number(raw?.value ?? 0);
    void formik.setValues({
      shipping_origin_cep: pickString(settings, 'shipping_origin_cep'),
      shipping_free_threshold: Number.isFinite(threshold) ? threshold : 0,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  return formik;
}

/**
 * Formulário Formik para redes sociais (Instagram, Facebook, Twitter, TikTok).
 *
 * Todos os campos são opcionais; URLs vazias são aceitas e persistidas como
 * string vazia.
 */
export function useSocialSettingsForm() {
  const { data: settings } = useAdminSettings();
  const upsert = useUpsertSetting();

  const formik = useFormik({
    initialValues: { instagram: '', facebook: '', twitter: '', tiktok: '' },
    validationSchema: socialSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values) => {
      await upsert.mutateAsync({
        key: 'social',
        value: {
          instagram: values.instagram || '',
          facebook: values.facebook || '',
          twitter: values.twitter || '',
          tiktok: values.tiktok || '',
        },
      });
    },
  });

  useEffect(() => {
    if (!settings) return;
    const social = pickObject(settings, 'social');
    void formik.setValues({
      instagram: social.instagram ?? '',
      facebook: social.facebook ?? '',
      twitter: social.twitter ?? '',
      tiktok: social.tiktok ?? '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  return formik;
}
