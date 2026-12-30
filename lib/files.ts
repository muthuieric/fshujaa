import { getInstructorId, hasPermission } from "@/lib/roles";
import { getCourseAccess } from "@/lib/access";
import { db } from "@/lib/db";

const MB = 1024 * 1024;
const images = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const documents = [
  ...images,
  "application/pdf",
  "text/plain",
  "text/csv",
  "application/zip",
  "application/x-zip-compressed",
  "application/msword",
  "application/vnd.ms-excel",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.*",
  "audio/*",
];

/** Decides whether someone may upload to a folder, and what. Web pages and SVGs are never allowed. */
export async function getUploadRules(userId: string, pathname: string) {
  const [folder, owner, name, ...rest] = pathname.split("/");
  if (!owner || !name || rest.length > 0) return null;

  if (folder === "submissions") {
    return owner === userId ? { allowedContentTypes: documents, maximumSizeInBytes: 10 * MB } : null;
  }
  if (folder === "images" || folder === "resources") {
    const instructorId = await getInstructorId();
    if (!instructorId) return null;
    const course = await db.course.findUnique({ where: { id: owner, instructorId }, select: { id: true } });
    if (!course) return null;
    return folder === "images"
      ? { allowedContentTypes: images, maximumSizeInBytes: 4 * MB }
      : { allowedContentTypes: documents, maximumSizeInBytes: 50 * MB };
  }
  return null;
}

/** Decides whether someone may open a stored file. */
export async function canOpenFile(userId: string | null, pathname: string) {
  const [folder, owner] = pathname.split("/");
  if (folder === "images") return true;
  if (!userId) return false;

  const fileUrl = `/api/files/${pathname}`;

  if (folder === "resources") {
    const resource = await db.resource.findFirst({
      where: { fileUrl },
      select: {
        section: {
          select: { isFree: true, isPublished: true, course: { select: { id: true, instructorId: true, price: true, isPublished: true } } },
        },
      },
    });
    if (!resource) return false;
    const { section } = resource;
    const { isInstructor, hasAccess } = await getCourseAccess(userId, section.course);
    if (isInstructor) return true;
    if (section.isPublished && section.course.isPublished && (section.isFree || hasAccess)) return true;
    return hasPermission("approvals:manage");
  }

  if (folder === "submissions") {
    if (owner === userId) return true;
    const submission = await db.submission.findFirst({
      where: { fileUrl, studentId: owner, assignment: { course: { instructorId: userId } } },
      select: { id: true },
    });
    return !!submission;
  }
  return false;
}
