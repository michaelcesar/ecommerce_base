-- AlterTable: Product ganha dimensões para cálculo de frete.
ALTER TABLE "products"
  ADD COLUMN "weight_grams" INTEGER,
  ADD COLUMN "width_cm"     INTEGER,
  ADD COLUMN "height_cm"    INTEGER,
  ADD COLUMN "length_cm"    INTEGER;

-- AlterTable: Order ganha snapshot do frete escolhido.
ALTER TABLE "orders"
  ADD COLUMN "shipping_cep"            TEXT,
  ADD COLUMN "shipping_carrier"        TEXT,
  ADD COLUMN "shipping_service"        TEXT,
  ADD COLUMN "shipping_price"          DECIMAL(10, 2),
  ADD COLUMN "shipping_deadline_days"  INTEGER,
  ADD COLUMN "shipping_address"        JSONB;
