import { clerkClient, type User } from "@clerk/nextjs/server";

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

/** Which of these people match a name or email. */
export async function searchUsers(userIds: string[], query: string) {
  const clerk = await clerkClient();
  const ids = Array.from(new Set(userIds));

  // For a very large list it's quicker to search everyone, then keep the ones we asked about
  if (ids.length > 500) {
    const { data } = await clerk.users.getUserList({ query, limit: 500 });
    const wanted = new Set(ids);
    return data.map((user) => user.id).filter((id) => wanted.has(id));
  }
  const found: string[] = [];
  for (let i = 0; i < ids.length; i += 100) {
    const { data } = await clerk.users.getUserList({ userId: ids.slice(i, i + 100), query, limit: 100 });
    found.push(...data.map((user) => user.id));
  }
  return found;
}

/** Full accounts for a list of user ids. */
export async function getUsers(userIds: string[]) {
  const clerk = await clerkClient();
  const users: User[] = [];
  for (let i = 0; i < userIds.length; i += 100) {
    users.push(...(await clerk.users.getUserList({ userId: userIds.slice(i, i + 100), limit: 100 })).data);
  }
  return users;
}
