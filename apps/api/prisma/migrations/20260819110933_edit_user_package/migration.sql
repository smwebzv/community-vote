/*
  Warnings:

  - You are about to drop the column `package` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "User" DROP COLUMN "package",
ADD COLUMN     "packagePlan" "PackagePlans" NOT NULL DEFAULT 'FREE';
