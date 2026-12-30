-- The site has three roles: admin, instructor and student. Everyone left in this table is an admin,
-- so reviewers and moderators are removed first instead of gaining more access.
DELETE FROM "StaffMember" WHERE "role" <> 'ADMIN';

-- AlterTable
ALTER TABLE "StaffMember" DROP COLUMN "role";

-- DropEnum
DROP TYPE "StaffRole";
