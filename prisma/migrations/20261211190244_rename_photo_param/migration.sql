/*
  Warnings:

  - You are about to drop the column `photoUrl` on the `Item` table. All the data in the column will be lost.
  - You are about to drop the column `image` on the `user` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Item" DROP COLUMN "photoUrl",
ADD COLUMN     "imagePublicIds" TEXT;

-- AlterTable
ALTER TABLE "user" DROP COLUMN "image",
ADD COLUMN     "imagePublicIds" TEXT;
