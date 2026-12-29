import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { db } from "@/lib/db";
import { translate, type Language } from "@/lib/i18n";
import { channels, sendEmails } from "@/lib/messaging";
import { reportError } from "@/lib/reportError";
import { siteUrl } from "@/lib/site";
import { getUsers } from "@/lib/users";

type Event = { title: string; body: string; link?: string };

/** Emails people about something that happened, once the response has gone out. Skips anyone who turned these off. */
export function emailAbout(userIds: string[], event: Event) {
  if (userIds.length === 0 || !channels().email || !siteUrl()) return;
  after(async () => {
    try {
      await sendAbout(Array.from(new Set(userIds)), event);
    } catch (err) {
      await reportError("event emails", randomUUID().slice(0, 8), err);
    }
  });
}

async function sendAbout(userIds: string[], event: Event) {
  const base = siteUrl();
  // Everyone needs a row, because the link that stops these emails holds its token
  await db.reminderSettings.createMany({ data: userIds.map((userId) => ({ userId })), skipDuplicates: true });
  const settings = await db.reminderSettings.findMany({ where: { userId: { in: userIds }, events: true }, select: { userId: true, token: true, language: true } });
  const accounts = new Map((await getUsers(settings.map((row) => row.userId))).map((user) => [user.id, user]));

  await sendEmails(
    settings.flatMap(({ userId, token, language }) => {
      const to = accounts.get(userId)?.primaryEmailAddress?.emailAddress;
      if (!to) return [];
      const t = (text: string) => translate(language as Language, text);
      const stop = `reminders/unsubscribe?token=${token}&kind=events`;
      return [{
        to,
        subject: t(event.title),
        text: `${event.body}\n${event.link ? `\n${base}${event.link}\n` : ""}\n${t("This is an automatic email from F-Shujaa.")}\n${t("Stop these emails:")} ${base}/${stop}`,
        unsubscribeUrl: `${base}/api/${stop}`,
      }];
    })
  );
}
