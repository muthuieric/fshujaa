import { clerkClient } from "@clerk/nextjs/server";

/** Names for a list of user ids, in as few requests as possible. */
export async function getUserNames(userIds: string[]) {
  const ids = Array.from(new Set(userIds));
  const names = new Map<string, string>();

  for (let i = 0; i < ids.length; i += 100) {
    const { data } = await (await clerkClient()).users.getUserList({ userId: ids.slice(i, i + 100), limit: 100 });
    for (const user of data) names.set(user.id, user.fullName || user.username || "Student");
  }
  return names;
}
