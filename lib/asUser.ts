import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

/**
 * Runs queries as one student, under PostgreSQL's row-level security. The database then returns only
 * rows that student may see, even if a query here forgets to ask for them.
 *
 * Use it whenever a page or route works with someone's own data. Plain `db` skips these rules, so keep it
 * for work that crosses people (teachers, groups, staff, payments, reminders) and check permissions first.
 *
 * The rules are in prisma/migrations/20261230200000_roles_audit_log_and_row_level_security.
 * Lesson content and quiz answers can't be read this way: choose columns with `select`, not `include`.
 */
export function asUser<T>(userId: string, queries: (tx: Prisma.TransactionClient) => Promise<T>) {
  return db.$transaction(
    async (tx) => {
      // Both settings end with the transaction, so they can't leak into someone else's request
      await tx.$queryRaw`SELECT set_config('app.user_id', ${userId}, true), set_config('role', 'fshujaa_student', true)`;
      return queries(tx);
    },
    { maxWait: 5_000, timeout: 10_000 }
  );
}
