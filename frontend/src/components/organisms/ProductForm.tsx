'use client';

import { useFormik } from 'formik';
import {
  Building2,
  CircleDollarSign,
  FileText,
  FolderTree,
  Hash,
  Images,
  Layers,
  Link2,
  MoveHorizontal,
  MoveVertical,
  Palette,
  Plus,
  Ruler,
  Shirt,
  Tag,
  Trash2,
  Type,
  Weight,
  X,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import * as Yup from 'yup';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Dropzone } from '@/components/molecules/Dropzone';
import { FormField } from '@/components/molecules/FormField';
import { MediaPickerModal } from '@/components/molecules/MediaPickerModal';
import { RichTextEditor } from '@/components/molecules/RichTextEditor';
import { GalleryManager } from '@/components/organisms/GalleryManager';
import {
  useAddProductImagesByUrl,
  useCreateProduct,
  useUpdateProduct,
  useUploadProductImages,
} from '@/hooks/useAdminProducts';
import { dismissProgress, notifyProgress } from '@/lib/notify';
import { useAdminBrands, useCreateBrand } from '@/hooks/useAdminBrands';
import {
  useAdminCategories,
  useCreateCategory,
} from '@/hooks/useAdminCategories';
import {
  useAdminCollections,
  useCreateCollection,
} from '@/hooks/useAdminCollections';
import { useAdminFabrics, useCreateFabric } from '@/hooks/useAdminFabrics';
import { richTextHasContent } from '@/lib/rich-text';
import { cn, formatCurrency } from '@/lib/utils';
import type { ProductInput } from '@/types/admin';
import type { Product, ProductStatus } from '@/types/catalog';

/** Opções de status com rótulos legíveis. */
const STATUS_OPTIONS: { value: ProductStatus; label: string }[] = [
  { value: 'DRAFT', label: 'Rascunho' },
  { value: 'ACTIVE', label: 'Ativo' },
  { value: 'ARCHIVED', label: 'Arquivado' },
];

/** Cor de variação editável no formulário. */
interface ColorRow {
  name: string;
  hexCode: string;
}

/** Valores do formulário de produto. */
interface ProductFormValues {
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: number;
  compareAtPrice: number | '';
  brand: string;
  fabric: string;
  status: ProductStatus;
  categoryId: string;
  careInstructions: string;
  technicalInfo: string;
  weightGrams: number | '';
  widthCm: number | '';
  heightCm: number | '';
  lengthCm: number | '';
  collectionIds: string[];
  colors: ColorRow[];
  sizes: { label: string }[];
  composition: { material: string; percentage: number }[];
  /** Estoque por variante; chave = `${tamanho}__${cor}`. */
  variantQty: Record<string, number>;
}

/** Chave da matriz de variantes (tamanho × cor). */
const vKey = (sizeLabel: string, colorName: string) =>
  `${sizeLabel}__${colorName}`;

/** Mensagem usada nos quatro campos de dimensão para frete. */
const dimensionRequired = (label: string) =>
  Yup.number()
    .transform((value, original) => (original === '' ? undefined : value))
    .typeError(`Informe ${label} como número inteiro.`)
    .integer(`${label} deve ser um número inteiro.`)
    .min(1, `${label} precisa ser maior que zero.`)
    .required(`Informe ${label} para calcular o frete.`);

/** Esquema Yup dos campos escalares do produto. */
const schema = Yup.object({
  name: Yup.string()
    .min(2, 'O nome do produto precisa ter pelo menos 2 caracteres.')
    .required('Defina um nome para o produto antes de salvar.'),
  sku: Yup.string()
    .min(
      2,
      'O SKU precisa ter pelo menos 2 caracteres para identificar o produto.',
    )
    .required('Informe um SKU único para o produto.'),
  description: Yup.string().test(
    'not-empty',
    'Escreva uma descrição que ajude o cliente a entender a peça.',
    richTextHasContent,
  ),
  price: Yup.number()
    .typeError('Informe o preço em números (use ponto para decimais).')
    .min(0, 'O preço não pode ser negativo.')
    .moreThan(0, 'O preço precisa ser maior que zero.')
    .required('Defina o preço de venda do produto.'),
  categoryId: Yup.string()
    .min(1, 'Selecione a categoria à qual o produto pertence.')
    .required('Escolha uma categoria antes de salvar.'),
  status: Yup.string()
    .oneOf(['DRAFT', 'ACTIVE', 'ARCHIVED'])
    .required('Defina o status do produto.'),
  weightGrams: dimensionRequired('o peso'),
  widthCm: dimensionRequired('a largura'),
  heightCm: dimensionRequired('a altura'),
  lengthCm: dimensionRequired('o comprimento'),
});

/** Deriva os valores iniciais a partir de um produto existente. */
function toDefaults(product?: Product): ProductFormValues {
  const variantQty: Record<string, number> = {};
  product?.sizes.forEach((size) =>
    size.variants.forEach((variant) => {
      variantQty[vKey(size.label, variant.color.name)] = variant.quantity;
    }),
  );

  return {
    name: product?.name ?? '',
    slug: product?.slug ?? '',
    sku: product?.sku ?? '',
    description: product?.description ?? '',
    price: product ? Number(product.price) : 0,
    compareAtPrice: product?.compareAtPrice
      ? Number(product.compareAtPrice)
      : '',
    brand: product?.brand ?? '',
    fabric: product?.fabric ?? '',
    status: (product?.status ?? 'DRAFT') as ProductStatus,
    categoryId: product?.category.id ?? '',
    careInstructions: product?.careInstructions ?? '',
    technicalInfo: product?.technicalInfo ?? '',
    weightGrams: product?.weightGrams ?? '',
    widthCm: product?.widthCm ?? '',
    heightCm: product?.heightCm ?? '',
    lengthCm: product?.lengthCm ?? '',
    collectionIds: product?.collections.map((c) => c.id) ?? [],
    colors:
      product?.colors.map((c) => ({
        name: c.name,
        hexCode: c.hexCode ?? '#1a1a1a',
      })) ?? [],
    sizes: product?.sizes.map((s) => ({ label: s.label })) ?? [],
    composition:
      product?.composition.map((r) => ({
        material: r.material,
        percentage: r.percentage,
      })) ?? [],
    variantQty,
  };
}

/** Botão-chip de seleção. */
function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-200',
        active
          ? 'border-foreground bg-foreground text-background'
          : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground',
      )}
    >
      {children}
    </button>
  );
}

/**
 * Formulário de criação/edição de produto.
 *
 * Organiza o cadastro em cartões: dados gerais (com preços e % de desconto
 * calculada ao vivo, categoria/status como chips e criação inline de
 * categoria), informações técnicas (tecido em badges vindos do CMS + instruções),
 * cores, a matriz de estoque por tamanho × cor, composição e coleções (chips
 * multi com criação inline). Na criação, redireciona para a edição após salvar
 * para que a galeria de imagens possa ser adicionada.
 *
 * @param props.product - Produto em edição (ou indefinido para criação).
 */
type PendingItem =
  | { kind: 'file'; file: File; preview: string }
  | { kind: 'url'; url: string };

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const uploadImages = useUploadProductImages();
  const addImagesByUrl = useAddProductImagesByUrl();
  const { data: categoriesPage } = useAdminCategories({ limit: 100 });
  const { data: collectionsPage } = useAdminCollections({ limit: 100 });
  const { data: fabricsPage } = useAdminFabrics({ limit: 100 });
  const { data: brandsPage } = useAdminBrands({ limit: 100 });
  const fabrics = fabricsPage?.items;
  const brands = brandsPage?.items;
  const createCategory = useCreateCategory();
  const createCollection = useCreateCollection();
  const createBrand = useCreateBrand();
  const createFabric = useCreateFabric();

  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [newCollection, setNewCollection] = useState({
    name: '',
    description: '',
  });
  const [newBrand, setNewBrand] = useState({ name: '', description: '' });
  const [newFabric, setNewFabric] = useState({ name: '', description: '' });
  const [newColor, setNewColor] = useState({ name: '', hexCode: '#1a1a1a' });
  const [newSize, setNewSize] = useState('');
  const [pendingItems, setPendingItems] = useState<PendingItem[]>([]);
  const [galleryPickerOpen, setGalleryPickerOpen] = useState(false);

  useEffect(() => {
    return () => {
      pendingItems.forEach((item) => {
        if (item.kind === 'file') URL.revokeObjectURL(item.preview);
      });
    };
  }, [pendingItems]);

  const addPendingFiles = (files: File[]) => {
    setPendingItems((prev) => [
      ...prev,
      ...files.map((file) => ({
        kind: 'file' as const,
        file,
        preview: URL.createObjectURL(file),
      })),
    ]);
  };

  const addPendingUrls = (urls: string[]) => {
    setPendingItems((prev) => [
      ...prev,
      ...urls.map((url) => ({ kind: 'url' as const, url })),
    ]);
  };

  const removePendingItem = (index: number) => {
    const item = pendingItems[index];
    if (item.kind === 'file') URL.revokeObjectURL(item.preview);
    setPendingItems((prev) => prev.filter((_, i) => i !== index));
  };

  const formik = useFormik<ProductFormValues>({
    initialValues: toDefaults(product),
    validationSchema: schema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: (values) => {
      const cleanColors = values.colors.filter((c) => c.name.trim());
      const cleanSizes = values.sizes.filter((s) => s.label.trim());

      const variants = cleanSizes.flatMap((size) =>
        cleanColors.map((color) => ({
          sizeLabel: size.label,
          colorName: color.name,
          quantity: values.variantQty[vKey(size.label, color.name)] ?? 0,
        })),
      );

      const payload: ProductInput = {
        name: values.name,
        slug: values.slug || undefined,
        sku: values.sku,
        description: values.description,
        price: values.price,
        compareAtPrice:
          values.compareAtPrice === '' ? null : Number(values.compareAtPrice),
        brand: values.brand || undefined,
        fabric: values.fabric || undefined,
        status: values.status,
        categoryId: values.categoryId,
        careInstructions: richTextHasContent(values.careInstructions)
          ? values.careInstructions
          : undefined,
        technicalInfo: richTextHasContent(values.technicalInfo)
          ? values.technicalInfo
          : undefined,
        weightGrams:
          values.weightGrams === '' ? null : Number(values.weightGrams),
        widthCm: values.widthCm === '' ? null : Number(values.widthCm),
        heightCm: values.heightCm === '' ? null : Number(values.heightCm),
        lengthCm: values.lengthCm === '' ? null : Number(values.lengthCm),
        collectionIds: values.collectionIds,
        colors: cleanColors.map((c) => ({ name: c.name, hexCode: c.hexCode })),
        sizes: cleanSizes,
        variants,
        composition: values.composition.filter((r) => r.material.trim()),
      };

      if (product) {
        update.mutate({ id: product.id, data: payload });
      } else {
        create.mutate(payload, {
          onSuccess: (created) => {
            const files = pendingItems
              .filter(
                (i): i is Extract<PendingItem, { kind: 'file' }> =>
                  i.kind === 'file',
              )
              .map((i) => i.file);
            const urls = pendingItems
              .filter(
                (i): i is Extract<PendingItem, { kind: 'url' }> =>
                  i.kind === 'url',
              )
              .map((i) => i.url);

            if (files.length > 0) {
              const progressId = `upload-${created.id}`;
              const productName = created.name;
              notifyProgress({
                id: progressId,
                title: 'Enviando imagens',
                description: `${files.length} ${files.length === 1 ? 'imagem' : 'imagens'} · ${productName}`,
                percent: 0,
              });
              uploadImages.mutate(
                {
                  id: created.id,
                  files,
                  onProgress: (percent) => {
                    notifyProgress({
                      id: progressId,
                      title: 'Enviando imagens',
                      description: `${percent}% · ${productName}`,
                      percent,
                    });
                  },
                },
                {
                  onSuccess: () => {
                    notifyProgress({
                      id: progressId,
                      title: 'Imagens enviadas',
                      description: productName,
                      percent: 100,
                      done: true,
                    });
                  },
                  onError: () => dismissProgress(progressId),
                },
              );
            }

            if (urls.length > 0) {
              addImagesByUrl.mutate({ id: created.id, urls });
            }
            router.push('/admin/produtos');
          },
        });
      }
    },
  });

  const { values, setFieldValue } = formik;
  const submitting = create.isPending || update.isPending;
  const categories = categoriesPage?.items ?? [];
  const collections = collectionsPage?.items ?? [];

  const discountPct =
    values.compareAtPrice !== '' &&
    Number(values.compareAtPrice) > Number(values.price)
      ? Math.round(
          ((Number(values.compareAtPrice) - Number(values.price)) /
            Number(values.compareAtPrice)) *
            100,
        )
      : 0;

  const err = (field: keyof ProductFormValues) =>
    formik.touched[field]
      ? (formik.errors[field] as string | undefined)
      : undefined;

  const toggleCollection = (id: string) =>
    setFieldValue(
      'collectionIds',
      values.collectionIds.includes(id)
        ? values.collectionIds.filter((c) => c !== id)
        : [...values.collectionIds, id],
    );

  const addCategoryInline = async () => {
    const name = newCategory.name.trim();
    if (!name) return;
    const created = await createCategory.mutateAsync({
      name,
      description: newCategory.description.trim() || undefined,
    });
    setNewCategory({ name: '', description: '' });
    void setFieldValue('categoryId', created.id);
  };

  const addCollectionInline = async () => {
    const name = newCollection.name.trim();
    if (!name) return;
    const created = await createCollection.mutateAsync({
      name,
      description: newCollection.description.trim() || undefined,
    });
    setNewCollection({ name: '', description: '' });
    void setFieldValue('collectionIds', [...values.collectionIds, created.id]);
  };

  const addBrandInline = async () => {
    const name = newBrand.name.trim();
    if (!name) return;
    const created = await createBrand.mutateAsync({
      name,
      description: newBrand.description.trim() || undefined,
    });
    setNewBrand({ name: '', description: '' });
    void setFieldValue('brand', created.name);
  };

  const addFabricInline = async () => {
    const name = newFabric.name.trim();
    if (!name) return;
    const created = await createFabric.mutateAsync({
      name,
      description: newFabric.description.trim() || undefined,
    });
    setNewFabric({ name: '', description: '' });
    void setFieldValue('fabric', created.name);
  };

  const addFabricToComposition = async () => {
    const name = newFabric.name.trim();
    if (!name) return;
    const created = await createFabric.mutateAsync({
      name,
      description: newFabric.description.trim() || undefined,
    });
    setNewFabric({ name: '', description: '' });
    void setFieldValue('composition', [
      ...values.composition,
      { material: created.name, percentage: 0 },
    ]);
  };

  const addColorInline = () => {
    const name = newColor.name.trim();
    if (!name) return;
    if (
      values.colors.some((c) => c.name.toLowerCase() === name.toLowerCase())
    ) {
      setNewColor({ name: '', hexCode: '#1a1a1a' });
      return;
    }
    void setFieldValue('colors', [
      ...values.colors,
      { name, hexCode: newColor.hexCode },
    ]);
    setNewColor({ name: '', hexCode: '#1a1a1a' });
  };

  const removeColor = (index: number) => {
    const removed = values.colors[index];
    void setFieldValue(
      'colors',
      values.colors.filter((_, i) => i !== index),
    );
    if (removed) {
      const nextQty: Record<string, number> = {};
      Object.entries(values.variantQty).forEach(([key, qty]) => {
        if (!key.endsWith(`__${removed.name}`)) nextQty[key] = qty;
      });
      void setFieldValue('variantQty', nextQty);
    }
  };

  const addSizeInline = () => {
    const label = newSize.trim();
    if (!label) return;
    if (
      values.sizes.some((s) => s.label.toLowerCase() === label.toLowerCase())
    ) {
      setNewSize('');
      return;
    }
    void setFieldValue('sizes', [...values.sizes, { label }]);
    setNewSize('');
  };

  const removeSize = (index: number) => {
    const removed = values.sizes[index];
    void setFieldValue(
      'sizes',
      values.sizes.filter((_, i) => i !== index),
    );
    if (removed) {
      const nextQty: Record<string, number> = {};
      Object.entries(values.variantQty).forEach(([key, qty]) => {
        if (!key.startsWith(`${removed.label}__`)) nextQty[key] = qty;
      });
      void setFieldValue('variantQty', nextQty);
    }
  };

  const toggleFabricInComposition = (fabricName: string) => {
    const present = values.composition.some((r) => r.material === fabricName);
    if (present) {
      void setFieldValue(
        'composition',
        values.composition.filter((r) => r.material !== fabricName),
      );
    } else {
      void setFieldValue('composition', [
        ...values.composition,
        { material: fabricName, percentage: 0 },
      ]);
    }
  };

  const updateFabricPercentage = (fabricName: string, percentage: number) => {
    void setFieldValue(
      'composition',
      values.composition.map((row) =>
        row.material === fabricName ? { ...row, percentage } : row,
      ),
    );
  };

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-8">
      <Card className="space-y-5 p-6">
        <h2 className="text-lg">Dados gerais</h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label="Nome" htmlFor="p-name" required error={err('name')}>
            <Input
              id="p-name"
              leftIcon={<Type />}
              {...formik.getFieldProps('name')}
            />
          </FormField>
          <FormField label="SKU" htmlFor="p-sku" required error={err('sku')}>
            <Input
              id="p-sku"
              leftIcon={<Hash />}
              {...formik.getFieldProps('sku')}
            />
          </FormField>
          <FormField
            label="Slug"
            htmlFor="p-slug"
            hint="Caso não defina, será gerado automaticamente baseado no nome do produto."
          >
            <Input
              id="p-slug"
              leftIcon={<Link2 />}
              {...formik.getFieldProps('slug')}
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Preço de venda"
              htmlFor="p-price"
              required
              error={err('price')}
            >
              <Input
                id="p-price"
                type="number"
                step="0.01"
                leftIcon={<CircleDollarSign />}
                {...formik.getFieldProps('price')}
              />
            </FormField>
            <FormField
              label="Preço original"
              htmlFor="p-compare"
              hint="Mostra o preço riscado e calcula o desconto exibido na vitrine."
            >
              <Input
                id="p-compare"
                type="number"
                step="0.01"
                leftIcon={<Tag />}
                {...formik.getFieldProps('compareAtPrice')}
              />
            </FormField>
          </div>
        </div>

        {discountPct > 0 && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Desconto exibido:</span>
            <span className="inline-flex items-center rounded-full bg-foreground px-2.5 py-0.5 text-xs font-semibold text-background">
              -{discountPct}%
            </span>
            <span className="text-xs text-muted-foreground">
              de {formatCurrency(Number(values.compareAtPrice))} por{' '}
              {formatCurrency(Number(values.price))}
            </span>
          </div>
        )}

        <FormField
          label="Descrição"
          htmlFor="p-desc"
          required
          error={err('description')}
        >
          <RichTextEditor
            value={values.description}
            onChange={(html) => setFieldValue('description', html)}
            placeholder="Descreva o produto (caimento, ocasião, destaques)…"
          />
        </FormField>

        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
          <div className="flex flex-col">
            <p className="mb-2 text-sm font-medium">
              Categoria <span className="text-destructive">*</span>
            </p>
            <div className="flex min-h-9 flex-wrap items-center gap-2">
              {categories.map((category) => (
                <Chip
                  key={category.id}
                  active={values.categoryId === category.id}
                  onClick={() => setFieldValue('categoryId', category.id)}
                >
                  {category.name}
                </Chip>
              ))}
              {categories.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Nenhuma categoria cadastrada. Crie abaixo ou em
                  &quot;Categorias&quot;.
                </p>
              )}
            </div>

            <div className="mt-auto pt-3">
              <div className="rounded-md border border-border bg-transparent p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Cadastrar nova categoria
                </p>
                <div className="grid grid-cols-1 gap-3">
                  <Input
                    placeholder="Nome"
                    leftIcon={<FolderTree />}
                    value={newCategory.name}
                    onChange={(e) =>
                      setNewCategory((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    className="h-9"
                  />
                  <Input
                    placeholder="Descrição"
                    leftIcon={<FileText />}
                    value={newCategory.description}
                    onChange={(e) =>
                      setNewCategory((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className="h-9"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addCategoryInline}
                  disabled={
                    !newCategory.name.trim() || createCategory.isPending
                  }
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Adicionar
                </Button>
              </div>
            </div>

            {err('categoryId') ? (
              <p className="mt-1 text-xs text-destructive">
                {err('categoryId')}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col">
            <p className="mb-2 text-sm font-medium">Marca</p>
            <div className="flex min-h-9 flex-wrap items-center gap-2">
              {(brands ?? []).map((brand) => (
                <Chip
                  key={brand.id}
                  active={values.brand === brand.name}
                  onClick={() =>
                    setFieldValue(
                      'brand',
                      values.brand === brand.name ? '' : brand.name,
                    )
                  }
                >
                  {brand.name}
                </Chip>
              ))}
              {(!brands || brands.length === 0) && (
                <p className="text-xs text-muted-foreground">
                  Nenhuma marca cadastrada. Crie abaixo ou em
                  &quot;Marcas&quot;.
                </p>
              )}
            </div>

            <div className="mt-auto pt-3">
              <div className="rounded-md border border-border bg-transparent p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Cadastrar nova marca
                </p>
                <div className="grid grid-cols-1 gap-3">
                  <Input
                    placeholder="Nome"
                    leftIcon={<Building2 />}
                    value={newBrand.name}
                    onChange={(e) =>
                      setNewBrand((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="h-9"
                  />
                  <Input
                    placeholder="Descrição"
                    leftIcon={<FileText />}
                    value={newBrand.description}
                    onChange={(e) =>
                      setNewBrand((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className="h-9"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addBrandInline}
                  disabled={!newBrand.name.trim() || createBrand.isPending}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Adicionar
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">Status</p>
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map((option) => (
              <Chip
                key={option.value}
                active={values.status === option.value}
                onClick={() => setFieldValue('status', option.value)}
              >
                {option.label}
              </Chip>
            ))}
          </div>
        </div>
      </Card>

      {product ? (
        <GalleryManager product={product} />
      ) : (
        <Card className="space-y-5 p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg">Galeria</h2>
              <p className="text-xs text-muted-foreground">
                A primeira imagem será a capa do produto na vitrine.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setGalleryPickerOpen(true)}
            >
              <Images className="size-4" aria-hidden />
              Selecionar da biblioteca
            </Button>
          </div>

          <Dropzone
            onFiles={addPendingFiles}
            disabled={uploadImages.isPending}
            hint={
              uploadImages.isPending
                ? 'Enviando…'
                : 'As imagens serão enviadas ao salvar o produto.'
            }
          />

          <MediaPickerModal
            open={galleryPickerOpen}
            onClose={() => setGalleryPickerOpen(false)}
            multiSelect
            onSelectMany={(urls) => {
              addPendingUrls(urls);
              setGalleryPickerOpen(false);
            }}
          />

          {pendingItems.length === 0 ? null : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {pendingItems.map((item, index) => {
                const src = item.kind === 'file' ? item.preview : item.url;
                const label =
                  item.kind === 'file'
                    ? item.file.name
                    : (item.url.split('/').pop() ?? 'imagem');
                return (
                  <div
                    key={`${item.kind}-${index}`}
                    className="overflow-hidden rounded-md border border-border"
                  >
                    <div className="relative aspect-[3/4] bg-muted">
                      <Image
                        src={src}
                        alt={label}
                        fill
                        sizes="200px"
                        className="object-cover"
                        unoptimized
                      />
                      {index === 0 ? (
                        <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-xs font-medium">
                          Capa
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-center justify-end p-2">
                      <button
                        type="button"
                        aria-label={`Remover ${label}`}
                        onClick={() => removePendingItem(index)}
                        className="rounded p-1 text-muted-foreground hover:text-foreground"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      <Card className="space-y-5 p-6">
        <h2 className="text-lg">Informações técnicas</h2>

        <FormField
          label="Detalhes técnicos"
          htmlFor="p-technical"
          hint="Materiais, acabamentos, construção e outros dados técnicos."
        >
          <RichTextEditor
            value={values.technicalInfo}
            onChange={(html) => setFieldValue('technicalInfo', html)}
            placeholder="Ex.: tecido dupla face, costura reforçada, zíper YKK…"
          />
        </FormField>
      </Card>

      <Card className="space-y-5 p-6">
        <h2 className="text-lg">Instruções de cuidado</h2>

        <FormField
          label="Instruções"
          htmlFor="p-care"
          hint="Cuidados de lavagem e conservação."
        >
          <RichTextEditor
            value={values.careInstructions}
            onChange={(html) => setFieldValue('careInstructions', html)}
            placeholder="Como lavar, secar e conservar o produto…"
          />
        </FormField>
      </Card>

      <Card className="space-y-4 p-6">
        <div>
          <h2 className="text-lg">Dimensões para frete</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Necessárias para o cálculo de frete na vitrine. Use a embalagem
            final (não as medidas do corpo da peça).
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <FormField
            label="Peso (g)"
            htmlFor="p-weight"
            required
            error={err('weightGrams')}
          >
            <Input
              id="p-weight"
              type="number"
              min={1}
              placeholder="350"
              leftIcon={<Weight />}
              {...formik.getFieldProps('weightGrams')}
            />
          </FormField>
          <FormField
            label="Largura (cm)"
            htmlFor="p-width"
            required
            error={err('widthCm')}
          >
            <Input
              id="p-width"
              type="number"
              min={1}
              placeholder="20"
              leftIcon={<MoveHorizontal />}
              {...formik.getFieldProps('widthCm')}
            />
          </FormField>
          <FormField
            label="Altura (cm)"
            htmlFor="p-height"
            required
            error={err('heightCm')}
          >
            <Input
              id="p-height"
              type="number"
              min={1}
              placeholder="3"
              leftIcon={<MoveVertical />}
              {...formik.getFieldProps('heightCm')}
            />
          </FormField>
          <FormField
            label="Comprimento (cm)"
            htmlFor="p-length"
            required
            error={err('lengthCm')}
          >
            <Input
              id="p-length"
              type="number"
              min={1}
              placeholder="30"
              leftIcon={<Ruler />}
              {...formik.getFieldProps('lengthCm')}
            />
          </FormField>
        </div>
      </Card>

      <Card className="space-y-4 p-6">
        <h2 className="text-lg">Cores</h2>

        <div className="flex min-h-9 flex-wrap items-center gap-2">
          {values.colors.map((color, index) => (
            <span
              key={`${color.name}-${index}`}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium"
            >
              <span
                className="size-3 rounded-full border border-border/50"
                style={{ background: color.hexCode }}
                aria-hidden="true"
              />
              {color.name}
              <button
                type="button"
                aria-label={`Remover ${color.name}`}
                onClick={() => removeColor(index)}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </span>
          ))}
          {values.colors.length === 0 && (
            <p className="text-xs text-muted-foreground">
              Nenhuma cor cadastrada. Cadastre abaixo.
            </p>
          )}
        </div>

        <div className="rounded-md border border-border bg-transparent p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Cadastrar nova cor
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <input
              type="color"
              aria-label="Cor"
              value={newColor.hexCode}
              onChange={(e) =>
                setNewColor((prev) => ({ ...prev, hexCode: e.target.value }))
              }
              className="h-9 w-12 shrink-0 cursor-pointer rounded-md border border-border bg-transparent"
            />
            <Input
              placeholder="Nome da cor (ex.: Preto)"
              leftIcon={<Palette />}
              value={newColor.name}
              onChange={(e) =>
                setNewColor((prev) => ({ ...prev, name: e.target.value }))
              }
              className="h-9"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addColorInline}
            disabled={!newColor.name.trim()}
          >
            <Plus className="size-4" aria-hidden="true" />
            Adicionar
          </Button>
        </div>
      </Card>

      <Card className="space-y-4 p-6">
        <h2 className="text-lg">Tamanhos</h2>

        <div className="flex min-h-9 flex-wrap items-center gap-2">
          {values.sizes.map((size, index) => (
            <span
              key={`${size.label}-${index}`}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium"
            >
              {size.label}
              <button
                type="button"
                aria-label={`Remover ${size.label}`}
                onClick={() => removeSize(index)}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </span>
          ))}
          {values.sizes.length === 0 && (
            <p className="text-xs text-muted-foreground">
              Nenhum tamanho cadastrado. Cadastre abaixo.
            </p>
          )}
        </div>

        <div className="rounded-md border border-border bg-transparent p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Cadastrar novo tamanho
          </p>
          <Input
            placeholder="Tamanho (ex.: M)"
            leftIcon={<Ruler />}
            value={newSize}
            onChange={(e) => setNewSize(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addSizeInline();
              }
            }}
            className="h-9 sm:max-w-xs"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addSizeInline}
            disabled={!newSize.trim()}
          >
            <Plus className="size-4" aria-hidden="true" />
            Adicionar
          </Button>
        </div>
      </Card>

      <Card className="space-y-4 p-6">
        <div>
          <h2 className="text-lg">Estoque por variação</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Cada combinação cor × tamanho é uma variação única — defina a
            quantidade abaixo.
          </p>
        </div>

        {values.sizes.some((s) => s.label.trim()) &&
        values.colors.some((c) => c.name.trim()) ? (
          <div className="overflow-x-auto rounded-md border border-border">
            <table className="w-full border-collapse text-sm">
              <thead className="border-b border-border bg-muted/40">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Tamanho \ Cor
                  </th>
                  {values.colors
                    .filter((c) => c.name.trim())
                    .map((color) => (
                      <th
                        key={color.name}
                        className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground"
                      >
                        <span className="flex items-center gap-1.5">
                          <span
                            className="size-3 rounded-full border border-border/50"
                            style={{ background: color.hexCode }}
                          />
                          {color.name}
                        </span>
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {values.sizes
                  .filter((s) => s.label.trim())
                  .map((size) => (
                    <tr
                      key={size.label}
                      className="border-b border-border last:border-0"
                    >
                      <td className="px-3 py-2 font-medium">{size.label}</td>
                      {values.colors
                        .filter((c) => c.name.trim())
                        .map((color) => {
                          const key = vKey(size.label, color.name);
                          return (
                            <td key={color.name} className="px-3 py-2">
                              <Input
                                type="number"
                                min={0}
                                aria-label={`Estoque ${size.label} / ${color.name}`}
                                value={values.variantQty[key] ?? 0}
                                onChange={(e) =>
                                  setFieldValue('variantQty', {
                                    ...values.variantQty,
                                    [key]: Number(e.target.value),
                                  })
                                }
                                className="h-9 w-20"
                              />
                            </td>
                          );
                        })}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Cadastre ao menos um tamanho e uma cor para definir o estoque por
            variação.
          </p>
        )}
      </Card>

      <Card className="space-y-4 p-6">
        <div>
          <h2 className="text-lg">Composição</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Selecione os tecidos cadastrados e ajuste o percentual de cada um. A
            soma ideal é 100%.
          </p>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">Tecidos disponíveis</p>
          <div className="flex flex-wrap gap-2">
            {(fabrics ?? []).map((fabric) => {
              const active = values.composition.some(
                (r) => r.material === fabric.name,
              );
              return (
                <Chip
                  key={fabric.id}
                  active={active}
                  onClick={() => toggleFabricInComposition(fabric.name)}
                >
                  {fabric.name}
                </Chip>
              );
            })}
            {(!fabrics || fabrics.length === 0) && (
              <p className="text-xs text-muted-foreground">
                Nenhum tecido cadastrado. Crie abaixo ou em &quot;Tecidos&quot;.
              </p>
            )}
          </div>
        </div>

        {values.composition.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Composição do produto</p>
            <div className="flex flex-wrap gap-2">
              {values.composition.map((row) => (
                <div
                  key={row.material}
                  className="inline-flex w-fit items-center gap-2 rounded-md border border-border px-3 py-1.5"
                >
                  <span className="text-sm font-medium">{row.material}</span>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    aria-label={`Percentual de ${row.material}`}
                    value={row.percentage}
                    onChange={(e) =>
                      updateFabricPercentage(
                        row.material,
                        Number(e.target.value),
                      )
                    }
                    className="h-8 w-20"
                  />
                  <span className="text-sm text-muted-foreground">%</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Remover ${row.material}`}
                    onClick={() => toggleFabricInComposition(row.material)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-md border border-border bg-transparent p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Cadastrar novo tecido
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              placeholder="Nome"
              leftIcon={<Shirt />}
              value={newFabric.name}
              onChange={(e) =>
                setNewFabric((prev) => ({ ...prev, name: e.target.value }))
              }
              className="h-9"
            />
            <Input
              placeholder="Descrição"
              leftIcon={<FileText />}
              value={newFabric.description}
              onChange={(e) =>
                setNewFabric((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              className="h-9"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addFabricToComposition}
            disabled={!newFabric.name.trim() || createFabric.isPending}
          >
            <Plus className="size-4" aria-hidden="true" />
            Adicionar tecido
          </Button>
        </div>
      </Card>

      <Card className="space-y-4 p-6">
        <h2 className="text-lg">Coleções</h2>
        <div className="flex min-h-9 flex-wrap items-center gap-2">
          {collections.map((collection) => (
            <Chip
              key={collection.id}
              active={values.collectionIds.includes(collection.id)}
              onClick={() => toggleCollection(collection.id)}
            >
              {collection.name}
            </Chip>
          ))}
          {collections.length === 0 && (
            <p className="text-xs text-muted-foreground">
              Nenhuma coleção cadastrada. Crie abaixo ou em
              &quot;Coleções&quot;.
            </p>
          )}
        </div>

        <div className="rounded-md border border-border bg-transparent p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Cadastrar nova coleção
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              placeholder="Nome"
              leftIcon={<Layers />}
              value={newCollection.name}
              onChange={(e) =>
                setNewCollection((prev) => ({ ...prev, name: e.target.value }))
              }
              className="h-9"
            />
            <Input
              placeholder="Descrição"
              leftIcon={<FileText />}
              value={newCollection.description}
              onChange={(e) =>
                setNewCollection((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              className="h-9"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addCollectionInline}
            disabled={!newCollection.name.trim() || createCollection.isPending}
          >
            <Plus className="size-4" aria-hidden="true" />
            Adicionar
          </Button>
        </div>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancelar
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting
            ? 'Salvando…'
            : product
              ? 'Salvar alterações'
              : 'Criar produto'}
        </Button>
      </div>
    </form>
  );
}

/**
 * Skeleton de um campo de formulário (rótulo + controle), fiel ao {@link FormField}.
 *
 * @param props.tall - Usa altura de textarea (para campos longos).
 */
function FieldSkeleton({ tall = false }: { tall?: boolean }) {
  return (
    <div className="space-y-2">
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className={cn('w-full rounded-md', tall ? 'h-24' : 'h-10')} />
    </div>
  );
}

/**
 * Skeleton fiel do {@link ProductForm}.
 *
 * Reproduz a sequência de cartões do formulário com os mesmos paddings (`p-6`),
 * grids de campos e a barra de ações final, evitando salto ao montar o
 * formulário real.
 */
export function ProductFormSkeleton() {
  return (
    <div className="space-y-8">
      <Card className="space-y-5 p-6">
        <Skeleton className="h-6 w-32" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <FieldSkeleton key={i} />
          ))}
        </div>
        <FieldSkeleton tall />
      </Card>

      <Card className="space-y-5 p-6">
        <Skeleton className="h-6 w-44" />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-7 w-20 rounded-full" />
          ))}
        </div>
        <FieldSkeleton />
      </Card>

      {['Cores', 'Tamanhos e estoque'].map((_, sectionIndex) => (
        <Card key={sectionIndex} className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-44" />
            <Skeleton className="h-8 w-28 rounded-md" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-md" />
            ))}
          </div>
        </Card>
      ))}

      <div className="flex justify-end gap-3">
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-36" />
      </div>
    </div>
  );
}
