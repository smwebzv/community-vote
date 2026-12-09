/*
  Warnings:

  - You are about to drop the column `userId` on the `Community` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Community" DROP CONSTRAINT "Community_userId_fkey";

-- AlterTable
ALTER TABLE "Community" DROP COLUMN "userId";
