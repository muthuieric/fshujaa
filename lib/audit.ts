import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export const auditActions = {
  "course.approved": "Approved a course",
  "sample.added": "Added sample data",
  "sample.removed": "Removed sample data",
  "course.rejected": "Sent back or took down a course",
  "instructor.approved": "Approved an instructor",
  "instructor.rejected": "Declined or removed an instructor",
  "post.removed": "Removed a post",
  "post.kept": "Kept a reported post",
  "path.saved": "Saved a learning path",
  "path.deleted": "Deleted a learning path",
  "payment.refunded": "Started a refund",
  "consent.confirmed": "Confirmed a parent's consent",
  "role.changed": "Changed someone's role",
};

/** Pass a transaction client to record the action only if the change itself succeeds. */
export const recordAction = (actorId: string, action: keyof typeof auditActions, detail: string, client: Prisma.TransactionClient = db) =>
  client.auditLog.create({ data: { actorId, action, detail: detail.slice(0, 500) } });
