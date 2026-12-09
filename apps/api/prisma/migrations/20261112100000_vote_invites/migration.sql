-- CreateTable
CREATE TABLE "VoteInvite" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "electionId" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VoteInvite_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "VoteInvite_tokenHash_key" ON "VoteInvite"("tokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "VoteInvite_electionId_memberId_key" ON "VoteInvite"("electionId", "memberId");

-- AddForeignKey
ALTER TABLE "VoteInvite" ADD CONSTRAINT "VoteInvite_electionId_fkey" FOREIGN KEY ("electionId") REFERENCES "Election"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VoteInvite" ADD CONSTRAINT "VoteInvite_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
