import { z } from "zod";

/** Files must come from this app's own uploads, so links can't point anywhere else. */
const uploadUrl = (folder: string) => z.string().max(500).startsWith(`/api/files/${folder}/`, "Upload the file here first");

export const courseUpdateSchema = z.object({
  title: z.string().trim().min(2).max(200),
  subtitle: z.string().max(500).optional(),
  description: z.string().optional(),
  categoryId: z.string().min(1),
  subCategoryId: z.string().min(1),
  levelId: z.string().optional(),
  imageUrl: z.union([z.literal(""), uploadUrl("images"), z.string().regex(/^\/covers\/[\w-]+\.jpg$/)]).optional(),
  price: z.number().min(0).max(1_000_000).optional(),
});

export const sectionUpdateSchema = z.object({
  title: z.string().trim().min(2).max(190),
  description: z.string().optional(),
  youtubeUrl: z.string().optional(),
  isFree: z.boolean().optional(),
  titleSw: z.string().trim().max(190).optional(),
  descriptionSw: z.string().optional(),
  practiceCode: z.string().max(20_000).optional(),
  transcript: z.string().max(100_000).optional(),
});

export const resourceSchema = z.object({ name: z.string().trim().min(2).max(190), fileUrl: uploadUrl("resources") });

export const assignmentSchema = z.object({
  title: z.string().trim().min(2, "The assignment needs a title").max(200),
  description: z.string().trim().min(1, "Add instructions").max(10_000),
  dueAt: z.string().datetime({ offset: true }).nullable(),
  points: z.number().int().min(1, "Points must be 1 to 1000").max(1000, "Points must be 1 to 1000"),
  passScore: z.number().int().min(1, "The pass mark must be 1 to 100").max(100, "The pass mark must be 1 to 100").default(50),
  isPublished: z.boolean(),
});

export const submissionSchema = z
  .object({
    assignmentId: z.string().min(1),
    content: z.string().trim().max(20_000).optional(),
    fileUrl: uploadUrl("submissions").optional().nullable(),
  })
  .refine((value) => value.content || value.fileUrl, "Write an answer or attach a file");

export const gradeSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("GRADED"),
    grade: z.number().min(0),
    feedback: z.string().trim().max(5000).optional(),
  }),
  z.object({
    status: z.literal("RETURNED"),
    feedback: z.string().trim().min(1, "Say what needs to change").max(5000),
  }),
]);

export const announcementSchema = z.object({
  courseId: z.string().min(1),
  title: z.string().trim().min(2, "Add a title").max(150),
  body: z.string().trim().min(1, "Write a message").max(5000),
});

/** Only https links, so a link can't run code or send people to an insecure page. */
const httpsUrl = (message: string) =>
  z.string().trim().max(500).refine((value) => URL.canParse(value) && new URL(value).protocol === "https:", message);

const courseIds = z.array(z.string().min(1)).max(50).transform((ids) => Array.from(new Set(ids)));

export const pathSchema = z.object({
  title: z.string().trim().min(2, "Add a title").max(150),
  description: z.string().trim().min(1, "Add a description").max(2000),
  isPublished: z.boolean(),
  courseIds,
}).refine((value) => !value.isPublished || value.courseIds.length > 0, "Add a course before publishing");

export const groupSchema = z.object({
  name: z.string().trim().min(2, "Name the group").max(100),
  courseIds: courseIds.refine((ids) => ids.length > 0, "Choose at least one course"),
});

export const liveClassSchema = z.object({
  courseId: z.string().min(1),
  title: z.string().trim().min(2, "Add a title").max(150),
  startsAt: z.string().datetime({ offset: true }).refine((value) => new Date(value) > new Date(), "Choose a time in the future"),
  durationMinutes: z.number().int().min(15, "Choose 15 to 480 minutes").max(480, "Choose 15 to 480 minutes"),
  joinUrl: httpsUrl("Paste the full meeting link, starting with https://"),
});

export const noteSchema = z.object({ sectionId: z.string().min(1), body: z.string().trim().max(10_000) });

export const profileSchema = z.object({
  headline: z.string().trim().max(120),
  portfolioUrl: z.union([z.literal(""), httpsUrl("Paste the full link, starting with https://")]),
  isPublic: z.boolean(),
});

/** `completedAt` and `studentId` are sent only for a lesson finished offline and saved later. */
export const lessonProgressSchema = z.object({ isCompleted: z.boolean(), completedAt: z.coerce.date().optional(), studentId: z.string().optional() });

export const lessonPositionSchema = z.object({ videoSeconds: z.number().int().min(0).max(86_400).optional() });
