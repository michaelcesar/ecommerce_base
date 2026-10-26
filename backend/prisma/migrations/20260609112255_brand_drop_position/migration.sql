-- DropColumn: remove `position` de Brand. Marcas não precisam de ordem manual;
-- a listagem ordena por nome no service.
ALTER TABLE "brands" DROP COLUMN "position";
