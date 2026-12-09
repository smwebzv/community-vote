-- When voting ended and how many members could vote then (election record).
ALTER TABLE "Election" ADD COLUMN "closedAt" TIMESTAMP(3);
ALTER TABLE "Election" ADD COLUMN "eligibleAtClose" INTEGER;
