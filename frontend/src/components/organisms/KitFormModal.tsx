'use client';

import { useFormik } from 'formik';
import * as Yup from 'yup';

import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RichTextEditor } from '@/components/molecules/RichTextEditor';
import { useAdminCategories } from '@/hooks/useAdminCategories';
import { useAdminProducts } from '@/hooks/useAdminProducts';
import { useCreateKit, useUpdateKit } from '@/hooks/useAdminKits';
import { richTextHasContent } from '@/lib/rich-text';
import { discountPercent, formatCurrency } from '@/lib/utils';
import type { AdminKit, KitInput } from '@/types/admin';
import type { Product } from '@/types/catalog';

const kitSchema = Yup.object({
  name: Yup.string().min(2, 'Mínimo 2 caracteres').required('Nome obrigatório'),
  sku: Yup.string().min(2, 'Mínimo 2 caracteres').required('SKU obrigatório'),
  description: Yup.string().optional(),
  brand: Yup.string().optional(),
  priceOverride: Yup.number().min(0).nullable().optional(),
  compareAtPrice: Yup.number().min(0).nullable().optional(),
  categoryId: Yup.string().optional(),
  status: Yup.string().oneOf(['DRAFT', 'ACTIVE', 'ARCHIVED']).optional(),
});

interface KitFormValues {
  name: string;
  sku: string;
  description: string;
  brand: string;
  priceOverride: string;
  compareAtPrice: string;
  categoryId: string;
  status: string;
  itemProductIds: string[];
  itemQuantities: Record<string, number>;
}

/**
 * Modal de criação/edição de Kits (looks).
 *
 * Reúne os campos de identificação, precificação (com soma automática quando
 * `priceOverride` não é fornecido), status e a seleção de produtos integrantes
 * do kit com quantidade por produto. Persiste via {@link useCreateKit} /
 * {@link useUpdateKit}, que cuidam de invalidação e feedback.
 *
 * @param props.open  - Visibilidade da modal.
 * @param props.kit   - Kit em edição (omitir para criação).
 * @param props.onClose - Callback para fechar a modal.
 */
export function KitFormModal({
  open,
  kit,
  onClose,
}: {
  open: boolean;
  kit?: AdminKit;
  onClose: () => void;
}) {
  const { data: categoriesPage } = useAdminCategories({ limit: 100 });
  const { data: productsPage } = useAdminProducts({ limit: 200 });
  const createMutation = useCreateKit();
  const updateMutation = useUpdateKit();
  const saving = createMutation.isPending || updateMutation.isPending;

  const formik = useFormik<KitFormValues>({
    enableReinitialize: true,
    initialValues: {
      name: kit?.name ?? '',
      sku: kit?.sku ?? '',
      description: kit?.description ?? '',
      brand: kit?.brand ?? '',
      priceOverride: kit?.priceOverride ? String(kit.priceOverride) : '',
      compareAtPrice: kit?.compareAtPrice ? String(kit.compareAtPrice) : '',
      categoryId: kit?.category?.id ?? '',
      status: kit?.status ?? 'DRAFT',
      itemProductIds: kit?.items.map((i) => i.product.id) ?? [],
      itemQuantities: Object.fromEntries(
        (kit?.items ?? []).map((i) => [i.product.id, i.quantity]),
      ),
    },
    validationSchema: kitSchema,
    onSubmit: (values) => {
      const payload: KitInput = {
        name: values.name,
        sku: values.sku,
        description: richTextHasContent(values.description)
          ? values.description
          : undefined,
        brand: values.brand || undefined,
        priceOverride: values.priceOverride
          ? Number(values.priceOverride)
          : null,
        compareAtPrice: values.compareAtPrice
          ? Number(values.compareAtPrice)
          : null,
        categoryId: values.categoryId || undefined,
        status: values.status as KitInput['status'],
        items: values.itemProductIds.map((productId, i) => ({
          productId,
          quantity: values.itemQuantities[productId] ?? 1,
          position: i,
        })),
      };
      const onSuccess = () => onClose();
      if (kit) {
        updateMutation.mutate({ id: kit.id, data: payload }, { onSuccess });
      } else {
        createMutation.mutate(payload, { onSuccess });
      }
    },
  });

  const categories = categoriesPage?.items ?? [];
  const allProducts: Product[] = (productsPage?.items ?? []) as Product[];
  const selectedProducts = allProducts.filter((p) =>
    formik.values.itemProductIds.includes(p.id),
  );

  const autoPrice = selectedProducts.reduce(
    (sum, p) =>
      sum + Number(p.price) * (formik.values.itemQuantities[p.id] ?? 1),
    0,
  );

  const previewDiscount = discountPercent(
    formik.values.priceOverride || '0',
    formik.values.compareAtPrice || '0',
  );

  const toggleProduct = (productId: string) => {
    const current = formik.values.itemProductIds;
    if (current.includes(productId)) {
      void formik.setFieldValue(
        'itemProductIds',
        current.filter((id) => id !== productId),
      );
    } else {
      void formik.setFieldValue('itemProductIds', [...current, productId]);
      void formik.setFieldValue('itemQuantities', {
        ...formik.values.itemQuantities,
        [productId]: 1,
      });
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={kit ? 'Editar kit' : 'Novo kit'}
      className="max-w-2xl"
    >
      <form onSubmit={formik.handleSubmit} className="space-y-5 pt-2">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Nome *</Label>
            <Input id="name" {...formik.getFieldProps('name')} />
            {formik.touched.name && formik.errors.name && (
              <p className="text-xs text-destructive">{formik.errors.name}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sku">SKU *</Label>
            <Input id="sku" {...formik.getFieldProps('sku')} />
            {formik.touched.sku && formik.errors.sku && (
              <p className="text-xs text-destructive">{formik.errors.sku}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">Descrição</Label>
          <RichTextEditor
            value={formik.values.description}
            onChange={(html) => void formik.setFieldValue('description', html)}
            placeholder="Descreva o look (composição, ocasião)…"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="brand">Marca</Label>
            <Input id="brand" {...formik.getFieldProps('brand')} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="categoryId">Categoria</Label>
            <Select
              value={formik.values.categoryId}
              onValueChange={(v) => void formik.setFieldValue('categoryId', v)}
            >
              <SelectTrigger id="categoryId">
                <SelectValue placeholder="Nenhuma" />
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
          </div>
        </div>

        <div className="rounded-lg border border-border p-4 space-y-4">
          <p className="text-sm font-medium">Preços</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="priceOverride">
                Preço de venda
                <span className="ml-1 text-xs text-muted-foreground">
                  (vazio = soma automática)
                </span>
              </Label>
              <Input
                id="priceOverride"
                type="number"
                step="0.01"
                placeholder={`Auto: ${formatCurrency(autoPrice)}`}
                {...formik.getFieldProps('priceOverride')}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="compareAtPrice">
                Preço original (riscado)
                <span className="ml-1 text-xs text-muted-foreground">
                  (opcional)
                </span>
              </Label>
              <Input
                id="compareAtPrice"
                type="number"
                step="0.01"
                {...formik.getFieldProps('compareAtPrice')}
              />
            </div>
          </div>
          {previewDiscount > 0 && (
            <p className="text-xs text-green-600">
              Desconto de {previewDiscount}% será exibido na vitrine.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="status">Status</Label>
          <Select
            value={formik.values.status}
            onValueChange={(v) => void formik.setFieldValue('status', v)}
          >
            <SelectTrigger id="status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DRAFT">Rascunho</SelectItem>
              <SelectItem value="ACTIVE">Ativo</SelectItem>
              <SelectItem value="ARCHIVED">Arquivado</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">
            Produtos do kit{' '}
            <span className="text-muted-foreground font-normal">
              ({formik.values.itemProductIds.length} selecionados)
            </span>
          </p>
          <div className="max-h-48 overflow-y-auto rounded-lg border border-border divide-y divide-border">
            {allProducts.length === 0 ? (
              <p className="p-3 text-sm text-muted-foreground">
                Carregando produtos…
              </p>
            ) : (
              allProducts.map((p) => {
                const selected = formik.values.itemProductIds.includes(p.id);
                return (
                  <label
                    key={p.id}
                    className="flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-muted/50"
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleProduct(p.id)}
                      className="size-4 rounded"
                    />
                    <span className="flex-1 text-sm truncate">{p.name}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {formatCurrency(Number(p.price))}
                    </span>
                    {selected && (
                      <input
                        type="number"
                        min={1}
                        value={formik.values.itemQuantities[p.id] ?? 1}
                        onChange={(e) =>
                          void formik.setFieldValue('itemQuantities', {
                            ...formik.values.itemQuantities,
                            [p.id]: Number(e.target.value),
                          })
                        }
                        onClick={(e) => e.preventDefault()}
                        className="w-16 rounded border border-input bg-background px-2 py-0.5 text-xs"
                      />
                    )}
                  </label>
                );
              })
            )}
          </div>
          {formik.values.itemProductIds.length > 0 && (
            <p className="text-xs text-muted-foreground">
              Soma automática: <strong>{formatCurrency(autoPrice)}</strong>
            </p>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Salvando…' : kit ? 'Salvar alterações' : 'Criar kit'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
