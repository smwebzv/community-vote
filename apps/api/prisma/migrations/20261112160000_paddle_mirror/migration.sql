
-- CreateTable
CREATE TABLE "PaddleCustomer" (
    "customerId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "userId" TEXT,
    "paddleUpdatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaddleCustomer_pkey" PRIMARY KEY ("customerId")
);

-- CreateTable
CREATE TABLE "PaddleSubscription" (
    "subscriptionId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "priceId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "interval" TEXT,
    "currentPeriodEnd" TIMESTAMP(3),
    "scheduledChangeAction" TEXT,
    "scheduledChangeAt" TIMESTAMP(3),
    "paddleUpdatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaddleSubscription_pkey" PRIMARY KEY ("subscriptionId")
);

-- CreateIndex
CREATE INDEX "PaddleCustomer_userId_idx" ON "PaddleCustomer"("userId");

-- CreateIndex
CREATE INDEX "PaddleSubscription_customerId_idx" ON "PaddleSubscription"("customerId");

-- AddForeignKey
ALTER TABLE "PaddleCustomer" ADD CONSTRAINT "PaddleCustomer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaddleSubscription" ADD CONSTRAINT "PaddleSubscription_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "PaddleCustomer"("customerId") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Keep customers that were already created for users (additive, nothing is removed).
INSERT INTO "PaddleCustomer" ("customerId", "email", "userId", "updatedAt")
SELECT s."paddleCustomerId", u."email", s."userId", CURRENT_TIMESTAMP
FROM "Subscription" s
JOIN "User" u ON u."id" = s."userId"
WHERE s."paddleCustomerId" IS NOT NULL
ON CONFLICT ("customerId") DO NOTHING;
