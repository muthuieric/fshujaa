-- The part of the points, in percent, that passes an assignment
ALTER TABLE "Assignment" ADD COLUMN "passScore" INTEGER NOT NULL DEFAULT 50;
