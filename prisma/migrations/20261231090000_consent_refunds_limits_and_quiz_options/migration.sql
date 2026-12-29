-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PaymentStatus" ADD VALUE 'REFUND_PENDING';
ALTER TYPE "PaymentStatus" ADD VALUE 'REFUNDED';

-- AlterTable
ALTER TABLE "ReminderSettings" ADD COLUMN     "events" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Quiz" ADD COLUMN     "maxAttempts" INTEGER,
ADD COLUMN     "shuffle" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "refundReason" TEXT,
ADD COLUMN     "refundedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Contact" ADD COLUMN     "handledAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "AccountSetup" (
    "userId" TEXT NOT NULL,
    "isAdult" BOOLEAN NOT NULL,
    "guardianName" TEXT,
    "guardianContact" TEXT,
    "guardianTokenHash" TEXT,
    "agreedAt" TIMESTAMP(3),
    "declinedAt" TIMESTAMP(3),
    "confirmedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AccountSetup_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "RateLimit" (
    "key" TEXT NOT NULL,
    "period" INTEGER NOT NULL,
    "count" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RateLimit_pkey" PRIMARY KEY ("key","period")
);

-- CreateTable
CREATE TABLE "ErrorLog" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ErrorLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AccountSetup_guardianTokenHash_key" ON "AccountSetup"("guardianTokenHash");

-- CreateIndex
CREATE INDEX "AccountSetup_isAdult_agreedAt_idx" ON "AccountSetup"("isAdult", "agreedAt");

-- CreateIndex
CREATE INDEX "RateLimit_expiresAt_idx" ON "RateLimit"("expiresAt");

-- CreateIndex
CREATE INDEX "ErrorLog_createdAt_idx" ON "ErrorLog"("createdAt");

-- Row-level security for the new tables. Students may read their own setup, without the guardian's token.
-- The other two are for the server only
ALTER TABLE "AccountSetup" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RateLimit" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ErrorLog" ENABLE ROW LEVEL SECURITY;
GRANT SELECT ("userId", "isAdult", "guardianName", "guardianContact", "agreedAt", "declinedAt", "createdAt") ON "AccountSetup" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "AccountSetup" FOR SELECT TO "fshujaa_student" USING ("userId" = "app_user_id"());
