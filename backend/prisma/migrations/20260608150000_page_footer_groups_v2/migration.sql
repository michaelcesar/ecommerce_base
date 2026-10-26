-- AlterEnum
BEGIN;
CREATE TYPE "PageFooterGroup_new" AS ENUM ('INSTITUTIONAL', 'HELP', 'CONTACT', 'ABOUT');
ALTER TABLE "pages" ALTER COLUMN "footer_group" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "footer_group" TYPE "PageFooterGroup_new" USING ("footer_group"::text::"PageFooterGroup_new");
ALTER TYPE "PageFooterGroup" RENAME TO "PageFooterGroup_old";
ALTER TYPE "PageFooterGroup_new" RENAME TO "PageFooterGroup";
DROP TYPE "PageFooterGroup_old";
ALTER TABLE "pages" ALTER COLUMN "footer_group" SET DEFAULT 'INSTITUTIONAL';
COMMIT;
