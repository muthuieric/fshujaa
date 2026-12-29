import { auth } from "@clerk/nextjs/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextRequest, NextResponse } from "next/server";
import { getUploadRules } from "@/lib/files";

/** Gives the browser permission to send one file straight to Vercel Blob. */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as HandleUploadBody;
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        const { userId } = await auth();
        const rules = userId && (await getUploadRules(userId, pathname));
        if (!rules) throw new Error("Not allowed");
        return { ...rules, addRandomSuffix: true };
      },
    });
    return NextResponse.json(result);
  } catch (err) {
    console.log("[uploads_POST]", err);
    return new NextResponse("Upload not allowed", { status: 400 });
  }
}
