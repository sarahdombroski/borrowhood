/*
  Warnings:

  - You are about to drop the column `imagePublicIds` on the `user` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "user" DROP COLUMN "imagePublicIds",
ADD COLUMN     "image" TEXT,
ADD COLUMN     "imagePublicId" TEXT;
