-- Public share link for closed elections, plus a stamp so the results
-- email goes out once. Existing closed votes get a token and are marked
-- notified so old ballots are not emailed again after deploy.
ALTER TABLE "Election" ADD COLUMN "resultsToken" TEXT;
ALTER TABLE "Election" ADD COLUMN "resultsNotifiedAt" TIMESTAMP(3);

UPDATE "Election"
SET
  "resultsToken" = replace(gen_random_uuid()::text, '-', ''),
  "resultsNotifiedAt" = COALESCE("endDate", "createdAt")
WHERE "status" = 'CLOSED';

CREATE UNIQUE INDEX "Election_resultsToken_key" ON "Election"("resultsToken");
