-- AlterTable: Fabric ganha descrição opcional (legenda exibida no CMS e
-- usada no card de composição do produto).
ALTER TABLE "fabrics" ADD COLUMN "description" TEXT;
