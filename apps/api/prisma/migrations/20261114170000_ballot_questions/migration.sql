-- CreateTable
CREATE TABLE "Question" (
    "id" TEXT NOT NULL,
    "electionId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- Existing ballots become a single question named after the election.
INSERT INTO "Question" ("id", "electionId", "title", "displayOrder")
SELECT 'q_' || "id", "id", "title", 0 FROM "Election";

-- CreateIndex
CREATE INDEX "Question_electionId_idx" ON "Question"("electionId");

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_electionId_fkey" FOREIGN KEY ("electionId") REFERENCES "Election"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "Candidate" ADD COLUMN "questionId" TEXT;

UPDATE "Candidate" SET "questionId" = 'q_' || "electionId";

ALTER TABLE "Candidate" ALTER COLUMN "questionId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Candidate" ADD CONSTRAINT "Candidate_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "Vote" ADD COLUMN "questionId" TEXT;

UPDATE "Vote" SET "questionId" = 'q_' || "electionId";

ALTER TABLE "Vote" ALTER COLUMN "questionId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- One answer per question, instead of one answer per election.
DROP INDEX "Vote_voterId_electionId_key";

-- CreateIndex
CREATE UNIQUE INDEX "Vote_voterId_questionId_key" ON "Vote"("voterId", "questionId");
