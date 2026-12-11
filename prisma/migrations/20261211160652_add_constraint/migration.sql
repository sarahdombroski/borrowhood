/*
  Warnings:

  - A unique constraint covering the columns `[userId,groupId]` on the table `JoinGroup` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "JoinGroup_userId_groupId_key" ON "JoinGroup"("userId", "groupId");
