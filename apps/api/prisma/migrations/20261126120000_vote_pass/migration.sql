-- CreateTable
CREATE TABLE "VotePass" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "voters" INTEGER NOT NULL,
    "paddleTransactionId" TEXT NOT NULL,
    "electionId" TEXT,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VotePass_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "VotePass_paddleTransactionId_key" ON "VotePass"("paddleTransactionId");

-- CreateIndex
CREATE UNIQUE INDEX "VotePass_electionId_key" ON "VotePass"("electionId");

-- CreateIndex
CREATE INDEX "VotePass_userId_idx" ON "VotePass"("userId");

-- AddForeignKey
ALTER TABLE "VotePass" ADD CONSTRAINT "VotePass_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VotePass" ADD CONSTRAINT "VotePass_electionId_fkey" FOREIGN KEY ("electionId") REFERENCES "Election"("id") ON DELETE SET NULL ON UPDATE CASCADE;

