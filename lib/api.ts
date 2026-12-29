import { randomUUID } from "node:crypto";
import { unstable_rethrow } from "next/navigation";
import { after, NextResponse } from "next/server";
import { ZodError } from "zod";

/** Throw this anywhere in an API route to stop with a message that's safe to show. */
export class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export const refuse = (message: string, status: number) => new NextResponse(message, { status });

// https://www.prisma.io/docs/orm/reference/error-reference
const databaseErrors: Record<string, [status: number, message: string]> = {
  P2002: [409, "This already exists"],
  P2003: [409, "Something this depends on no longer exists"],
  P2025: [404, "Not Found"],
  P1001: [503, "The site is busy. Try again in a moment."],
  P1002: [503, "The site is busy. Try again in a moment."],
  P1008: [503, "The site is busy. Try again in a moment."],
  P1017: [503, "The site is busy. Try again in a moment."],
  P2024: [503, "The site is busy. Try again in a moment."],
  P2028: [503, "The site is busy. Try again in a moment."],
  P2034: [503, "The site is busy. Try again in a moment."],
  ECONNREFUSED: [503, "The site is busy. Try again in a moment."],
  ETIMEDOUT: [503, "The site is busy. Try again in a moment."],
};

/** Turns any failure into the right response. Details go to the log, never to the visitor. */
export function errorResponse(name: string, err: unknown) {
  // redirect() and notFound() work by throwing, so let Next.js have those
  unstable_rethrow(err);
  if (err instanceof HttpError) return refuse(err.message, err.status);
  if ((err instanceof SyntaxError && /JSON/.test(err.message)) || err instanceof ZodError) return refuse("Invalid request", 400);

  const code = err && typeof err === "object" && "code" in err ? String(err.code) : "";
  const known = databaseErrors[code];
  if (known && known[0] !== 503) return refuse(known[1], known[0]);

  // The same reference is in the log and the response, so a report can be traced
  const reference = randomUUID().slice(0, 8);
  console.error(`[${name}] ${reference}`, err);
  try {
    // Imported here because reporting uses the database, which uses nothing from this file
    after(async () => (await import("@/lib/reportError")).reportError(name, reference, err));
  } catch {
    // Not inside a request, such as in tests
  }
  const response = known ? refuse(known[1], known[0]) : refuse("Internal Server Error", 500);
  response.headers.set("X-Error-Reference", reference);
  return response;
}

/** Runs an API handler with the error handling above. */
export async function handle(name: string, action: () => Promise<Response>) {
  try {
    return await action();
  } catch (err) {
    return errorResponse(name, err);
  }
}
