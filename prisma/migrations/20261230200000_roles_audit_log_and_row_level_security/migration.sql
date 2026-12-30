-- CreateEnum
CREATE TYPE "StaffRole" AS ENUM ('ADMIN', 'REVIEWER', 'MODERATOR');

-- DropIndex
DROP INDEX "Notification_userId_idx";

-- CreateTable
CREATE TABLE "StaffMember" (
    "userId" TEXT NOT NULL,
    "role" "StaffRole" NOT NULL,
    "addedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StaffMember_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "detail" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_action_createdAt_idx" ON "AuditLog"("action", "createdAt");

-- CreateIndex
CREATE INDEX "Course_isPublished_createdAt_idx" ON "Course"("isPublished", "createdAt");

-- CreateIndex
CREATE INDEX "Notification_userId_createdAt_idx" ON "Notification"("userId", "createdAt");

-- Row-level security ---------------------------------------------------------
-- Requests that work with a student's own data switch to the role below (lib/asUser.ts), and the
-- database then hides everyone else's rows. The account that owns the tables, which the rest of the
-- server uses, isn't restricted. Any other database account gets nothing.

DO $$
BEGIN
  -- Roles belong to the whole server, so another database may have made it already
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'fshujaa_student') THEN
    CREATE ROLE "fshujaa_student" NOLOGIN;
  END IF;
  EXECUTE format('GRANT "fshujaa_student" TO %I', current_user);
  EXECUTE format('GRANT USAGE ON SCHEMA %I TO "fshujaa_student"', current_schema());
END $$;

-- Who is asking. Empty means nobody, and matches no rows
CREATE FUNCTION "app_user_id"() RETURNS TEXT LANGUAGE sql STABLE AS $$
  SELECT nullif(current_setting('app.user_id', true), '')
$$;

ALTER TABLE "Instructor" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ReminderSettings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Course" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SubCategory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Level" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Section" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MuxData" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Resource" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Progress" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Purchase" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Enrollment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Quiz" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Question" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Attempt" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Assignment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Submission" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Certificate" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Review" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Discussion" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Announcement" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Notification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Coupon" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Payment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Contact" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Report" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AiUsage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LearningPath" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LearningPathCourse" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Group" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GroupCourse" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GroupMember" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LiveClass" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LessonNote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SavedCourse" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SkillsProfile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StaffMember" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditLog" ENABLE ROW LEVEL SECURITY;

-- A student's own rows
GRANT SELECT ON "Progress" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "Progress" FOR SELECT TO "fshujaa_student" USING ("studentId" = "app_user_id"());
GRANT SELECT ON "Enrollment" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "Enrollment" FOR SELECT TO "fshujaa_student" USING ("studentId" = "app_user_id"());
GRANT SELECT ON "Purchase" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "Purchase" FOR SELECT TO "fshujaa_student" USING ("customerId" = "app_user_id"());
GRANT SELECT ON "Payment" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "Payment" FOR SELECT TO "fshujaa_student" USING ("studentId" = "app_user_id"());
GRANT SELECT ON "Certificate" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "Certificate" FOR SELECT TO "fshujaa_student" USING ("studentId" = "app_user_id"());
GRANT SELECT ON "Attempt" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "Attempt" FOR SELECT TO "fshujaa_student" USING ("studentId" = "app_user_id"());
GRANT SELECT ON "Submission" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "Submission" FOR SELECT TO "fshujaa_student" USING ("studentId" = "app_user_id"());
GRANT SELECT ON "LessonNote" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "LessonNote" FOR SELECT TO "fshujaa_student" USING ("studentId" = "app_user_id"());
GRANT SELECT ON "SavedCourse" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "SavedCourse" FOR SELECT TO "fshujaa_student" USING ("studentId" = "app_user_id"());
GRANT SELECT ON "GroupMember" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "GroupMember" FOR SELECT TO "fshujaa_student" USING ("studentId" = "app_user_id"());
GRANT SELECT ON "Notification" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "Notification" FOR SELECT TO "fshujaa_student" USING ("userId" = "app_user_id"());
GRANT SELECT ON "ReminderSettings" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "ReminderSettings" FOR SELECT TO "fshujaa_student" USING ("userId" = "app_user_id"());
GRANT SELECT ON "AiUsage" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "AiUsage" FOR SELECT TO "fshujaa_student" USING ("userId" = "app_user_id"());
GRANT SELECT ON "SkillsProfile" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "SkillsProfile" FOR SELECT TO "fshujaa_student" USING ("userId" = "app_user_id"());
GRANT SELECT ON "Instructor" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "Instructor" FOR SELECT TO "fshujaa_student" USING ("userId" = "app_user_id"());
GRANT SELECT ON "Review" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "Review" FOR SELECT TO "fshujaa_student" USING ("studentId" = "app_user_id"());
GRANT SELECT ON "Discussion" TO "fshujaa_student";
CREATE POLICY "own_rows" ON "Discussion" FOR SELECT TO "fshujaa_student" USING ("authorId" = "app_user_id"());

-- Things students may write themselves. Progress, quiz results, enrolments, payments and certificates
-- are left out: only the server records those, after checking the rules
GRANT INSERT, UPDATE, DELETE ON "LessonNote" TO "fshujaa_student";
CREATE POLICY "write_own" ON "LessonNote" FOR ALL TO "fshujaa_student" USING ("studentId" = "app_user_id"()) WITH CHECK ("studentId" = "app_user_id"());
GRANT INSERT, UPDATE, DELETE ON "SavedCourse" TO "fshujaa_student";
CREATE POLICY "write_own" ON "SavedCourse" FOR ALL TO "fshujaa_student" USING ("studentId" = "app_user_id"()) WITH CHECK ("studentId" = "app_user_id"());
GRANT INSERT, UPDATE, DELETE ON "SkillsProfile" TO "fshujaa_student";
CREATE POLICY "write_own" ON "SkillsProfile" FOR ALL TO "fshujaa_student" USING ("userId" = "app_user_id"()) WITH CHECK ("userId" = "app_user_id"());
GRANT INSERT, UPDATE, DELETE ON "ReminderSettings" TO "fshujaa_student";
CREATE POLICY "write_own" ON "ReminderSettings" FOR ALL TO "fshujaa_student" USING ("userId" = "app_user_id"()) WITH CHECK ("userId" = "app_user_id"());

-- Students can mark notifications as read, and change nothing else about them
GRANT UPDATE ("readAt", "updatedAt") ON "Notification" TO "fshujaa_student";
CREATE POLICY "mark_own" ON "Notification" FOR UPDATE TO "fshujaa_student" USING ("userId" = "app_user_id"()) WITH CHECK ("userId" = "app_user_id"());

-- Handing in work: never a grade or feedback, and never after it has been graded
GRANT INSERT ("id", "assignmentId", "studentId", "content", "fileUrl", "status", "submittedAt", "createdAt", "updatedAt") ON "Submission" TO "fshujaa_student";
GRANT UPDATE ("content", "fileUrl", "status", "submittedAt", "updatedAt") ON "Submission" TO "fshujaa_student";
CREATE POLICY "hand_in" ON "Submission" FOR INSERT TO "fshujaa_student" WITH CHECK ("studentId" = "app_user_id"() AND "status" = 'SUBMITTED');
CREATE POLICY "hand_in_again" ON "Submission" FOR UPDATE TO "fshujaa_student"
  USING ("studentId" = "app_user_id"() AND "status" <> 'GRADED') WITH CHECK ("studentId" = "app_user_id"() AND "status" = 'SUBMITTED');

-- The catalogue. Lesson content, meeting links and quiz questions are left out of these columns
GRANT SELECT ON "Category", "SubCategory", "Level", "Course" TO "fshujaa_student";
GRANT SELECT ("id", "title", "titleSw", "position", "isPublished", "isFree", "courseId") ON "Section" TO "fshujaa_student";
GRANT SELECT ("id", "title", "isPublished", "passScore", "courseId", "sectionId", "createdAt") ON "Quiz" TO "fshujaa_student";
GRANT SELECT ON "Assignment" TO "fshujaa_student";
CREATE POLICY "read_all" ON "Category" FOR SELECT TO "fshujaa_student" USING (true);
CREATE POLICY "read_all" ON "SubCategory" FOR SELECT TO "fshujaa_student" USING (true);
CREATE POLICY "read_all" ON "Level" FOR SELECT TO "fshujaa_student" USING (true);
-- Unpublished courses stay visible to people who joined them, for their records
CREATE POLICY "published_or_joined" ON "Course" FOR SELECT TO "fshujaa_student" USING (
  "isPublished" OR "instructorId" = "app_user_id"()
  OR EXISTS (SELECT 1 FROM "Enrollment" e WHERE e."courseId" = "Course"."id" AND e."studentId" = "app_user_id"())
  OR EXISTS (SELECT 1 FROM "Purchase" p WHERE p."courseId" = "Course"."id" AND p."customerId" = "app_user_id"())
);
CREATE POLICY "in_visible_course" ON "Section" FOR SELECT TO "fshujaa_student" USING (
  EXISTS (SELECT 1 FROM "Course" c WHERE c."id" = "Section"."courseId")
);
CREATE POLICY "in_visible_course" ON "Quiz" FOR SELECT TO "fshujaa_student" USING (
  EXISTS (SELECT 1 FROM "Course" c WHERE c."id" = "Quiz"."courseId")
);

-- Assignments and live classes: only in courses the student has joined, or teaches
CREATE POLICY "in_joined_course" ON "Assignment" FOR SELECT TO "fshujaa_student" USING (
  EXISTS (SELECT 1 FROM "Enrollment" e WHERE e."courseId" = "Assignment"."courseId" AND e."studentId" = "app_user_id"())
  OR EXISTS (SELECT 1 FROM "Purchase" p WHERE p."courseId" = "Assignment"."courseId" AND p."customerId" = "app_user_id"())
);
GRANT SELECT ON "LiveClass" TO "fshujaa_student";
CREATE POLICY "in_joined_course" ON "LiveClass" FOR SELECT TO "fshujaa_student" USING (
  EXISTS (SELECT 1 FROM "Enrollment" e WHERE e."courseId" = "LiveClass"."courseId" AND e."studentId" = "app_user_id"())
  OR EXISTS (SELECT 1 FROM "Purchase" p WHERE p."courseId" = "LiveClass"."courseId" AND p."customerId" = "app_user_id"())
  OR EXISTS (SELECT 1 FROM "Course" c WHERE c."id" = "LiveClass"."courseId" AND c."instructorId" = "app_user_id"())
);

-- Groups the student belongs to. The join code isn't included
GRANT SELECT ("id", "name", "leaderId", "createdAt") ON "Group" TO "fshujaa_student";
GRANT SELECT ON "GroupCourse" TO "fshujaa_student";
CREATE POLICY "joined" ON "Group" FOR SELECT TO "fshujaa_student" USING (
  EXISTS (SELECT 1 FROM "GroupMember" m WHERE m."groupId" = "Group"."id" AND m."studentId" = "app_user_id"())
);
CREATE POLICY "joined" ON "GroupCourse" FOR SELECT TO "fshujaa_student" USING (
  EXISTS (SELECT 1 FROM "GroupMember" m WHERE m."groupId" = "GroupCourse"."groupId" AND m."studentId" = "app_user_id"())
);
