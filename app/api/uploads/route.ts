import { auth } from "@clerk/nextjs/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextRequest, NextResponse } from "next/server";
import { requireReady } from "@/lib/accountSetup";
import { limitRequests } from "@/lib/rateLimit";
import { errorResponse, HttpError } from "@/lib/api";
import { getUploadRules } from "@/lib/files";
import { saveLocalFile, usesLocalFiles } from "@/lib/localFiles";

/** Gives the browser permission to send one file straight to Vercel Blob. */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as HandleUploadBody;
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        const { userId } = await auth();
        if (userId) await Promise.all([requireReady(userId), limitRequests("upload", userId)]);
    const rules = userId && (await getUploadRules(userId, pathname));
        if (!rules) throw new Error("Not allowed");
        return { ...rules, addRandomSuffix: true };
      },
    });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof HttpError) return errorResponse("uploads_POST", err);
    console.log("[uploads_POST]", err);
    return new NextResponse("Upload not allowed", { status: 400 });
  }
}

/** Takes the file itself, only while working on your own computer without Vercel Blob. */
export async function PUT(req: NextRequest) {
  if (!usesLocalFiles()) return new NextResponse("Not Found", { status: 404 });
  try {
    const requested = req.nextUrl.searchParams.get("pathname") || "";
    const { userId } = await auth();
    if (userId) await Promise.all([requireReady(userId), limitRequests("upload", userId)]);
    const rules = userId && (await getUploadRules(userId, requested));
    const type = (req.headers.get("content-type") || "").split(";")[0];
    const isAllowed = rules && rules.allowedContentTypes.some((allowed) => (allowed.endsWith("*") ? type.startsWith(allowed.slice(0, -1)) : allowed === type));
    if (!isAllowed) throw new Error("Not allowed");

    const contents = await req.arrayBuffer();
    if (contents.byteLength > rules.maximumSizeInBytes) throw new Error("Too large");

    // A new name each time, like Vercel Blob, so nothing gets overwritten
    const pathname = requested.replace(/([^/]+)$/, `${crypto.randomUUID().slice(0, 8)}-$1`);
    await saveLocalFile(pathname, contents);
    return NextResponse.json({ pathname });
  } catch (err) {
    if (err instanceof HttpError) return errorResponse("uploads_PUT", err);
    console.log("[uploads_PUT]", err);
    return new NextResponse("Upload not allowed", { status: 400 });
  }
}
