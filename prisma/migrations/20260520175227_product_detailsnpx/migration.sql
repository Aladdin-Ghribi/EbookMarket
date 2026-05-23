-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "authorBio" TEXT,
ADD COLUMN     "details" JSONB,
ADD COLUMN     "faqs" JSONB,
ADD COLUMN     "highlights" JSONB,
ADD COLUMN     "reviews" JSONB,
ADD COLUMN     "toc" JSONB;
