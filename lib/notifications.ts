import { db } from "@/lib/db";
import { NotificationType } from "@prisma/client";

export async function createNotification(params: {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
  metadata?: any;
}) {
  try {
    return await db.notification.create({
      data: {
        userId: params.userId,
        type: params.type,
        title: params.title,
        body: params.body,
        link: params.link,
        metadata: params.metadata ?? undefined,
      },
    });
  } catch (err) {
    console.log("[createNotification]", err);
    return null;
  }
}

export async function notifyUsers(userIds: string[], payload: Omit<Parameters<typeof createNotification>[0], "userId">) {
  const unique = Array.from(new Set(userIds.filter(Boolean)));
  await Promise.all(unique.map((userId) => createNotification({ userId, ...payload })));
}
