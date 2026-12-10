-- AlterTable
ALTER TABLE "WebsiteSettings" ADD COLUMN "translations" JSONB NOT NULL DEFAULT '{}';

-- AlterTable
ALTER TABLE "PageContent" ADD COLUMN "translations" JSONB NOT NULL DEFAULT '{}';

-- AlterTable
ALTER TABLE "NavigationItem" ADD COLUMN "labelId" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Artist" ADD COLUMN "translations" JSONB NOT NULL DEFAULT '{}';

-- AlterTable
ALTER TABLE "Release" ADD COLUMN "translations" JSONB NOT NULL DEFAULT '{}';
