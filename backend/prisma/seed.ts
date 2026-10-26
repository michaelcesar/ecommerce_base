import {
  Prisma,
  PrismaClient,
  ProductStatus,
  UserRole,
} from '@prisma/client';
import * as argon2 from 'argon2';

/**
 * Script de povoamento (seed) do banco.
 *
 * Idempotente por design (usa `upsert` em chaves únicas), pode ser executado
 * múltiplas vezes sem duplicar dados. Cria um usuário administrador, a taxonomia
 * inicial (categorias), uma coleção em destaque e produtos de demonstração já
 * publicados, com tamanhos, estoque, composição e imagens.
 */
const prisma = new PrismaClient();

/** Gera uma URL de imagem de demonstração estável a partir de uma semente. */
function placeholder(seed: string): string {
  return `https://picsum.photos/seed/${seed}/900/1200`;
}

/**
 * Executa o povoamento completo do banco.
 */
async function main(): Promise<void> {
  const adminPassword = await argon2.hash('Admin@123456');
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@example.com',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
    },
  });

  const categoriesData = [
    { name: 'Categoria Exemplo 1', slug: 'categoria-exemplo-1' },
    { name: 'Categoria Exemplo 2', slug: 'categoria-exemplo-2' },
    { name: 'Categoria Exemplo 3', slug: 'categoria-exemplo-3' },
    { name: 'Categoria Exemplo 4', slug: 'categoria-exemplo-4' },
  ];

  const categories = await Promise.all(
    categoriesData.map((category) =>
      prisma.category.upsert({
        where: { slug: category.slug },
        update: {},
        create: { ...category },
      }),
    ),
  );
  const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));

  const fabricsData = [
    'Algodão',
    'Algodão Premium',
    'Sarja',
    'Linho',
    'Moletom',
    'Dry-fit',
    'Malha',
    'Viscose',
    'Poliéster',
    'Bambu',
  ];
  await Promise.all(
    fabricsData.map((name) =>
      prisma.fabric.upsert({
        where: { name },
        update: {},
        create: { name },
      }),
    ),
  );

  const collection = await prisma.collection.upsert({
    where: { slug: 'essentials' },
    update: {},
    create: {
      name: 'Essentials',
      slug: 'essentials',
      description: 'O núcleo da coleção: produtos atemporais.',
      bannerUrl: placeholder('app-essentials-banner'),
      isFeatured: true,
    },
  });

  const productsData = [
    {
      name: 'Produto Exemplo 1',
      slug: 'produto-exemplo-1',
      sku: 'SKU-001',
      description:
        'Produto de exemplo com acabamento premium e atenção aos detalhes.',
      price: 199.9,
      categorySlug: 'categoria-exemplo-1',
      fabric: '100% algodão penteado 30.1, 240g/m².',
      careInstructions: 'Lavar à mão, não usar alvejante, secar à sombra.',
      composition: [{ material: 'Algodão', percentage: 100 }],
      images: ['app-cam-001-a', 'app-cam-001-b'],
    },
    {
      name: 'Produto Exemplo 2',
      slug: 'produto-exemplo-2',
      sku: 'SKU-002',
      description: 'Produto de exemplo com acabamento resistente e design funcional.',
      price: 369.9,
      categorySlug: 'categoria-exemplo-2',
      fabric: '80% algodão, 20% poliéster, 380g/m².',
      careInstructions: 'Lavar do avesso a 30°C.',
      composition: [
        { material: 'Algodão', percentage: 80 },
        { material: 'Poliéster', percentage: 20 },
      ],
      images: ['app-mol-001-a', 'app-mol-001-b'],
    },
    {
      name: 'Produto Exemplo 3',
      slug: 'produto-exemplo-3',
      sku: 'SKU-003',
      description:
        'Produto de exemplo com estrutura resistente e acabamento cuidadoso.',
      price: 449.9,
      categorySlug: 'categoria-exemplo-3',
      fabric: 'Sarja 100% algodão.',
      careInstructions: 'Lavar com cores semelhantes.',
      composition: [{ material: 'Algodão', percentage: 100 }],
      images: ['app-cal-001-a', 'app-cal-001-b'],
    },
    {
      name: 'Produto Exemplo 4',
      slug: 'produto-exemplo-4',
      sku: 'SKU-004',
      description: 'Produto de exemplo com design minimalista e acabamento discreto.',
      price: 129.9,
      categorySlug: 'categoria-exemplo-4',
      fabric: 'Frente em algodão, traseira em poliéster.',
      careInstructions: 'Limpeza local com pano úmido.',
      composition: [
        { material: 'Algodão', percentage: 60 },
        { material: 'Poliéster', percentage: 40 },
      ],
      images: ['app-ace-001-a'],
    },
  ];

  const sizeLabels = ['P', 'M', 'G', 'GG'];
  const colorsData = [
    { name: 'Preto', hexCode: '#1a1a1a' },
    { name: 'Branco', hexCode: '#f5f5f5' },
  ];

  for (const product of productsData) {
    const category = categoryBySlug.get(product.categorySlug)!;

    const created = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        description: product.description,
        price: product.price,
        status: ProductStatus.ACTIVE,
        fabric: product.fabric,
        careInstructions: product.careInstructions,
        category: { connect: { id: category.id } },
        collections: { connect: { id: collection.id } },
        composition: {
          create: product.composition.map((row, index) => ({
            material: row.material,
            percentage: row.percentage,
            position: index,
          })),
        },
        colors: {
          create: colorsData.map((color, index) => ({
            name: color.name,
            hexCode: color.hexCode,
            position: index,
          })),
        },
        sizes: {
          create: sizeLabels.map((label, index) => ({
            label,
            position: index,
          })),
        },
        images: {
          create: product.images.map((seed, index) => ({
            url: placeholder(seed),
            position: index,
            isPrimary: index === 0,
          })),
        },
      },
      include: { sizes: true, colors: true },
    });

    const variantCount = await prisma.productVariant.count({
      where: { size: { productId: created.id } },
    });
    if (variantCount === 0) {
      const rows = created.sizes.flatMap((size) =>
        created.colors.map((color) => ({
          sizeId: size.id,
          colorId: color.id,
          quantity: 12,
        })),
      );
      await prisma.productVariant.createMany({
        data: rows,
        skipDuplicates: true,
      });
    }
  }

  const bannerCount = await prisma.banner.count();
  if (bannerCount === 0) {
    await prisma.banner.create({
      data: {
        title: 'Coleção Essentials',
        subtitle: 'O essencial, elevado ao premium.',
        imageUrl: placeholder('app-banner-essentials'),
        linkUrl: '/?category=categoria-exemplo-1',
        position: 0,
        isActive: true,
      },
    });
  }

  const settings: { key: string; value: Prisma.InputJsonValue }[] = [
    {
      key: 'social',
      value: {
        instagram: 'https://instagram.com/ecommercebase',
        twitter: 'https://twitter.com/ecommercebase',
      },
    },
    {
      key: 'footer',
      value: { tagline: 'Produtos selecionados com acabamento premium.' },
    },
    { key: 'store_name', value: 'E-commerce' },
    {
      key: 'store_description',
      value: 'Produtos selecionados com acabamento premium.',
    },
    { key: 'whatsapp_number', value: '5511999999999' },
  ];
  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: { key: setting.key, value: setting.value },
    });
  }

  // eslint-disable-next-line no-console
  console.log(`Seed concluído. Admin: ${admin.email} / senha: Admin@123456`);
}

main()
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error('Falha ao executar o seed:', error);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
