import type { Instrumentation } from "next";

/** Next.js calls this when a page fails on the server. API routes report through errorResponse(). */
export const onRequestError: Instrumentation.onRequestError = async (err, _request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { reportError } = await import("@/lib/reportError");
  const reference = err && typeof err === "object" && "digest" in err ? String(err.digest) : "none";
  await reportError(context.routePath, reference, err);
};
