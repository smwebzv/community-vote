-- Anonymous ballots.
--
-- Before: "Vote" held (voterId, candidateId, createdAt), so anyone with database
-- access could see who voted for what.
-- After:  "VoteReceipt" says THAT a member voted, "Vote" says WHAT was chosen,
-- and nothing links the two. Users and their memberships are not touched.

-- 1. Receipts: one row per member per election, copied from the existing votes.
CREATE TABLE "VoteReceipt" (
    "id" TEXT NOT NULL,
    "voterId" TEXT NOT NULL,
    "electionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VoteReceipt_pkey" PRIMARY KEY ("id")
);

INSERT INTO "VoteReceipt" ("id", "voterId", "electionId", "createdAt")
SELECT gen_random_uuid()::text, "voterId", "electionId", MIN("createdAt")
FROM "Vote"
GROUP BY "voterId", "electionId";

CREATE UNIQUE INDEX "VoteReceipt_voterId_electionId_key" ON "VoteReceipt"("voterId", "electionId");
CREATE INDEX "VoteReceipt_electionId_idx" ON "VoteReceipt"("electionId");

ALTER TABLE "VoteReceipt" ADD CONSTRAINT "VoteReceipt_voterId_fkey" FOREIGN KEY ("voterId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "VoteReceipt" ADD CONSTRAINT "VoteReceipt_electionId_fkey" FOREIGN KEY ("electionId") REFERENCES "Election"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- 2. Rebuild "Vote" without the voter and the timestamp. The rows are copied in
--    random order with fresh random ids: the old cuid ids embed the creation
--    time and the physical row order follows insertion order, either of which
--    could be matched against the receipts.
CREATE TABLE "Vote_anonymous" AS
SELECT gen_random_uuid()::text AS "id", "electionId", "questionId", "candidateId"
FROM "Vote"
ORDER BY random();

DROP TABLE "Vote";
ALTER TABLE "Vote_anonymous" RENAME TO "Vote";

ALTER TABLE "Vote" ALTER COLUMN "id" SET NOT NULL;
ALTER TABLE "Vote" ALTER COLUMN "electionId" SET NOT NULL;
ALTER TABLE "Vote" ALTER COLUMN "questionId" SET NOT NULL;
ALTER TABLE "Vote" ALTER COLUMN "candidateId" SET NOT NULL;
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_pkey" PRIMARY KEY ("id");

CREATE INDEX "Vote_electionId_idx" ON "Vote"("electionId");
CREATE INDEX "Vote_candidateId_idx" ON "Vote"("candidateId");

ALTER TABLE "Vote" ADD CONSTRAINT "Vote_electionId_fkey" FOREIGN KEY ("electionId") REFERENCES "Election"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- 3. Community membership: a member always belongs to a community, once.
--    Memberships with no community can never be used; duplicates keep the
--    strongest row (admin, then approved, then oldest).
DELETE FROM "CommunityMembers" WHERE "communityId" IS NULL;

DELETE FROM "CommunityMembers"
WHERE "id" IN (
    SELECT "id" FROM (
        SELECT "id",
               ROW_NUMBER() OVER (
                   PARTITION BY "memberId", "communityId"
                   ORDER BY ("memberRole" = 'ADMIN') DESC,
                            ("memberStatus" = 'APPROVED') DESC,
                            "createdAt" ASC
               ) AS rn
        FROM "CommunityMembers"
    ) ranked
    WHERE ranked.rn > 1
);

ALTER TABLE "CommunityMembers" DROP CONSTRAINT "CommunityMembers_communityId_fkey";
ALTER TABLE "CommunityMembers" ALTER COLUMN "communityId" SET NOT NULL;
ALTER TABLE "CommunityMembers" ADD CONSTRAINT "CommunityMembers_communityId_fkey" FOREIGN KEY ("communityId") REFERENCES "Community"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE UNIQUE INDEX "CommunityMembers_memberId_communityId_key" ON "CommunityMembers"("memberId", "communityId");
