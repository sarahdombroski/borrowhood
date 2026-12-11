-- AlterTable
ALTER TABLE "user" ALTER COLUMN "imagePublicIds" DROP NOT NULL,
ALTER COLUMN "imagePublicIds" SET DATA TYPE TEXT;
