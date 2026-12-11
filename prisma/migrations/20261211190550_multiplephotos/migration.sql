/*
  Warnings:

  - The `imagePublicIds` column on the `Item` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `imagePublicIds` column on the `user` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "Item" DROP COLUMN "imagePublicIds",
ADD COLUMN     "imagePublicIds" TEXT[];

-- AlterTable
ALTER TABLE "user" DROP COLUMN "imagePublicIds",
ADD COLUMN     "imagePublicIds" TEXT[];
