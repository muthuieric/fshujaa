-- When a student last opened a lesson, and where they stopped its video
ALTER TABLE "Progress" ADD COLUMN "openedAt" TIMESTAMP(3),
ADD COLUMN "videoSeconds" INTEGER NOT NULL DEFAULT 0;

UPDATE "Progress" SET "openedAt" = "completedAt" WHERE "completedAt" IS NOT NULL;

CREATE INDEX "Progress_studentId_openedAt_idx" ON "Progress"("studentId", "openedAt");
