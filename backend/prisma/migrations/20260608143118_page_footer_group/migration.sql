-- CreateEnum
CREATE TYPE "PageFooterGroup" AS ENUM ('INSTITUTIONAL', 'HELP', 'LEGAL');

-- AlterTable
ALTER TABLE "pages" ADD COLUMN     "footer_group" "PageFooterGroup" NOT NULL DEFAULT 'INSTITUTIONAL';
