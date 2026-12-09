-- AlterTable
ALTER TABLE "Election" ADD COLUMN     "communityId" TEXT;

-- AddForeignKey
ALTER TABLE "Election" ADD CONSTRAINT "Election_communityId_fkey" FOREIGN KEY ("communityId") REFERENCES "Community"("id") ON DELETE SET NULL ON UPDATE CASCADE;
