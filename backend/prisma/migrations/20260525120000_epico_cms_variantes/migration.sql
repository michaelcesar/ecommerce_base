-- DropForeignKey
ALTER TABLE "inventory" DROP CONSTRAINT "inventory_product_size_id_fkey";

-- AlterTable
ALTER TABLE "_CollectionToProduct" DROP CONSTRAINT "_CollectionToProduct_AB_pkey";

-- AlterTable
ALTER TABLE "banners" ADD COLUMN     "mobile_image_url" TEXT,
ALTER COLUMN "title" DROP NOT NULL;

-- AlterTable
ALTER TABLE "categories" ADD COLUMN     "banner_url" TEXT;

-- AlterTable
ALTER TABLE "order_items" ADD COLUMN     "color_name" TEXT;

-- AlterTable
ALTER TABLE "products" DROP COLUMN "modeling";

-- DropTable
DROP TABLE "inventory";

-- CreateTable
CREATE TABLE "product_variants" (
    "id" UUID NOT NULL,
    "size_id" UUID NOT NULL,
    "color_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "reserved" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_variants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fabrics" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fabrics_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "product_variants_size_id_idx" ON "product_variants"("size_id");

-- CreateIndex
CREATE INDEX "product_variants_color_id_idx" ON "product_variants"("color_id");

-- CreateIndex
CREATE UNIQUE INDEX "product_variants_size_id_color_id_key" ON "product_variants"("size_id", "color_id");

-- CreateIndex
CREATE UNIQUE INDEX "fabrics_name_key" ON "fabrics"("name");

-- CreateIndex
CREATE UNIQUE INDEX "_CollectionToProduct_AB_unique" ON "_CollectionToProduct"("A", "B");

-- AddForeignKey
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_size_id_fkey" FOREIGN KEY ("size_id") REFERENCES "product_sizes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_color_id_fkey" FOREIGN KEY ("color_id") REFERENCES "product_colors"("id") ON DELETE CASCADE ON UPDATE CASCADE;

