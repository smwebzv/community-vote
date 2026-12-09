-- CreateEnum
CREATE TYPE "PackagePlans" AS ENUM ('FREE', 'PRO', 'BUSINESS');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "package" "PackagePlans" NOT NULL DEFAULT 'FREE';
