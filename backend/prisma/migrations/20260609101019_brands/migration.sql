-- CreateTable: lookup de marcas (similar a fabrics).
CREATE TABLE "brands" (
    "id"          UUID NOT NULL,
    "name"        TEXT NOT NULL,
    "description" TEXT,
    "position"    INTEGER NOT NULL DEFAULT 0,
    "created_at"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at"  TIMESTAMP(3) NOT NULL,

    CONSTRAINT "brands_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "brands_name_key" ON "brands"("name");
