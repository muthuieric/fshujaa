import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";

export async function getCourseCompletion(studentId: string, courseId: string) {
  const sections = await db.section.findMany({
    where: { courseId, isPublished: true },
    select: { id: true },
  });
  const total = sections.length;
  if (total === 0) return { total: 0, completed: 0, percent: 0, isComplete: false };
  const completed = await db.progress.count({
    where: { studentId, sectionId: { in: sections.map((s) => s.id) }, isCompleted: true },
  });
  const percent = Math.round((completed / total) * 100);
  return { total, completed, percent, isComplete: completed === total };
}

export async function ensureEnrollment(studentId: string, courseId: string) {
  return db.enrollment.upsert({
    where: { studentId_courseId: { studentId, courseId } },
    update: {},
    create: { studentId, courseId },
  });
}

export async function issueCertificateIfEligible(studentId: string, courseId: string) {
  const completion = await getCourseCompletion(studentId, courseId);
  if (!completion.isComplete) return null;

  await db.enrollment.updateMany({
    where: { studentId, courseId, completedAt: null },
    data: { completedAt: new Date() },
  });

  const existing = await db.certificate.findUnique({
    where: { studentId_courseId: { studentId, courseId } },
  });
  if (existing) return existing;

  const certificateNo = `FS-${courseId.slice(0, 6).toUpperCase()}-${studentId.slice(0, 6).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
  const cert = await db.certificate.create({
    data: {
      studentId,
      courseId,
      certificateNo,
      verificationUrl: `/certificates/verify/${certificateNo}`,
    },
  });

  await createNotification({
    userId: studentId,
    type: "CERTIFICATE_ISSUED",
    title: "Certificate issued",
    body: "You completed the course and earned a certificate.",
    link: `/courses/${courseId}/overview`,
    metadata: { courseId, certificateId: cert.id },
  });

  return cert;
}
