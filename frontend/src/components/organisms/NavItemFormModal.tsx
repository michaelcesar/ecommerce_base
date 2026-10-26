'use client';

import { useFormik } from 'formik';
import { Link2, Type } from 'lucide-react';
import * as Yup from 'yup';

import { FormField } from '@/components/molecules/FormField';
import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAdminCategories } from '@/hooks/useAdminCategories';
import { useAdminCollections } from '@/hooks/useAdminCollections';
import { useCreateNavItem, useUpdateNavItem } from '@/hooks/useAdminNav';
import type { NavItemAdmin, NavItemInput } from '@/types/admin';

const schema = Yup.object({
  label: Yup.string().min(1).required('Informe o rótulo.'),
  linkType: Yup.string().oneOf(['none', 'custom', 'category', 'collection']),
  href: Yup.string().optional(),
  categoryId: Yup.string().optional(),
  collectionId: Yup.string().optional(),
  featuredCollection1Id: Yup.string().optional(),
  featuredCollection2Id: Yup.string().optional(),
});

type LinkType = 'none' | 'custom' | 'category' | 'collection';

const EMPTY = {
  label: '',
  linkType: 'none' as LinkType,
  href: '',
  categoryId: '',
  collectionId: '',
  featuredCollection1Id: '',
  featuredCollection2Id: '',
};

/**
 * Modal de criação/edição de item de menu.
 *
 * Quando `parentId` está definido, o item é criado como subitem (sem
 * coleções em destaque). Sem `parentId`, trata-se de item de topo.
 *
 * @param props.item - Item em edição (undefined = criação).
 * @param props.parentId - ID do pai para criação de subitem.
 */
export function NavItemFormModal({
  open,
  onClose,
  item,
  parentId,
}: {
  open: boolean;
  onClose: () => void;
  item?: NavItemAdmin;
  parentId?: string;
}) {
  const create = useCreateNavItem();
  const update = useUpdateNavItem();
  const { data: categoriesData } = useAdminCategories({ page: 1, limit: 100 });
  const { data: collectionsData } = useAdminCollections({
    page: 1,
    limit: 100,
  });

  const categories = categoriesData?.items ?? [];
  const collections = collectionsData?.items ?? [];

  const isTopLevel = !parentId && !item?.parentId;

  const deriveLinkType = (i?: NavItemAdmin): LinkType => {
    if (!i) return 'none';
    if (i.categoryId) return 'category';
    if (i.collectionId) return 'collection';
    if (i.href) return 'custom';
    return 'none';
  };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: item
      ? {
          label: item.label,
          linkType: deriveLinkType(item),
          href: item.href ?? '',
          categoryId: item.categoryId ?? '',
          collectionId: item.collectionId ?? '',
          featuredCollection1Id: item.featuredCollection1Id ?? '',
          featuredCollection2Id: item.featuredCollection2Id ?? '',
        }
      : EMPTY,
    validationSchema: schema,
    onSubmit: (values) => {
      const payload: NavItemInput = {
        label: values.label,
        parentId: item?.parentId ?? parentId,
        href:
          values.linkType === 'custom' ? values.href || undefined : undefined,
        categoryId:
          values.linkType === 'category'
            ? values.categoryId || undefined
            : undefined,
        collectionId:
          values.linkType === 'collection'
            ? values.collectionId || undefined
            : undefined,
        featuredCollection1Id:
          isTopLevel && values.featuredCollection1Id
            ? values.featuredCollection1Id
            : undefined,
        featuredCollection2Id:
          isTopLevel && values.featuredCollection2Id
            ? values.featuredCollection2Id
            : undefined,
      };

      const onSuccess = () => onClose();
      if (item) {
        update.mutate({ id: item.id, data: payload }, { onSuccess });
      } else {
        create.mutate(payload, { onSuccess });
      }
    },
  });

  const submitting = create.isPending || update.isPending;
  const linkType = formik.values.linkType as LinkType;

  const title = item
    ? 'Editar item'
    : parentId
      ? 'Novo subitem'
      : 'Novo item de menu';

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <form onSubmit={formik.handleSubmit} className="space-y-4">
        <FormField
          label="Rótulo"
          htmlFor="nav-label"
          required
          error={formik.touched.label ? formik.errors.label : undefined}
        >
          <Input
            id="nav-label"
            placeholder="Categoria Exemplo"
            leftIcon={<Type />}
            {...formik.getFieldProps('label')}
          />
        </FormField>

        <FormField label="Tipo de link" htmlFor="nav-link-type">
          <Select
            value={linkType}
            onValueChange={(v) => void formik.setFieldValue('linkType', v)}
          >
            <SelectTrigger id="nav-link-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Sem link direto</SelectItem>
              <SelectItem value="category">Categoria</SelectItem>
              <SelectItem value="collection">Coleção</SelectItem>
              <SelectItem value="custom">URL personalizada</SelectItem>
            </SelectContent>
          </Select>
        </FormField>

        {linkType === 'custom' && (
          <FormField label="URL" htmlFor="nav-href">
            <Input
              id="nav-href"
              placeholder="/produtos?sort=newest"
              leftIcon={<Link2 />}
              {...formik.getFieldProps('href')}
            />
          </FormField>
        )}

        {linkType === 'category' && (
          <FormField label="Categoria" htmlFor="nav-cat">
            <Select
              value={formik.values.categoryId}
              onValueChange={(v) => void formik.setFieldValue('categoryId', v)}
            >
              <SelectTrigger id="nav-cat">
                <SelectValue placeholder="Selecione…" />
              </SelectTrigger>
              <SelectContent>
                {categories.length === 0 ? (
                  <SelectEmpty message="Nenhuma categoria cadastrada." />
                ) : (
                  categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </FormField>
        )}

        {linkType === 'collection' && (
          <FormField label="Coleção" htmlFor="nav-col">
            <Select
              value={formik.values.collectionId}
              onValueChange={(v) =>
                void formik.setFieldValue('collectionId', v)
              }
            >
              <SelectTrigger id="nav-col">
                <SelectValue placeholder="Selecione…" />
              </SelectTrigger>
              <SelectContent>
                {collections.length === 0 ? (
                  <SelectEmpty message="Nenhuma coleção cadastrada." />
                ) : (
                  collections.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </FormField>
        )}

        {isTopLevel && (
          <div className="grid grid-cols-2 gap-4 border-t border-border pt-4">
            <FormField label="Destaque 1" htmlFor="nav-feat1">
              <Select
                value={formik.values.featuredCollection1Id || '_none'}
                onValueChange={(v) =>
                  void formik.setFieldValue(
                    'featuredCollection1Id',
                    v === '_none' ? '' : v,
                  )
                }
              >
                <SelectTrigger id="nav-feat1">
                  <SelectValue placeholder="Nenhuma" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">Nenhuma</SelectItem>
                  {collections.length === 0 ? (
                    <SelectEmpty message="Nenhuma coleção cadastrada." />
                  ) : (
                    collections.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Destaque 2" htmlFor="nav-feat2">
              <Select
                value={formik.values.featuredCollection2Id || '_none'}
                onValueChange={(v) =>
                  void formik.setFieldValue(
                    'featuredCollection2Id',
                    v === '_none' ? '' : v,
                  )
                }
              >
                <SelectTrigger id="nav-feat2">
                  <SelectValue placeholder="Nenhuma" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">Nenhuma</SelectItem>
                  {collections.length === 0 ? (
                    <SelectEmpty message="Nenhuma coleção cadastrada." />
                  ) : (
                    collections.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </FormField>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={submitting || !formik.isValid}>
            {submitting ? 'Salvando…' : item ? 'Salvar' : 'Criar'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
