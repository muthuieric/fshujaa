import { auth } from "@clerk/nextjs/server";
import { get } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { canOpenFile } from "@/lib/files";
import { readLocalFile, usesLocalFiles } from "@/lib/localFiles";

async function openFile(pathname: string) {
  if (usesLocalFiles()) {
    const file = await readLocalFile(pathname);
    return file && { body: new Uint8Array(file.contents), contentType: file.contentType, size: file.contents.byteLength };
  }
  const file = await get(pathname, { access: "private" });
  if (!file || file.statusCode !== 200) return null;
  return { body: file.stream, contentType: file.blob.contentType, size: file.blob.size };
}

/** Serves files from private storage after checking who is asking. */
export async function GET(req: NextRequest, props: { params: Promise<{ path: string[] }> }) {
  try {
    const pathname = (await props.params).path.join("/");
    const isImage = pathname.startsWith("images/");
    const { userId } = isImage ? { userId: null } : await auth();

    if (!(await canOpenFile(userId, pathname))) return new NextResponse("Not Found", { status: 404 });

    const file = await openFile(pathname);
    if (!file) return new NextResponse("Not Found", { status: 404 });

    return new NextResponse(file.body, {
      headers: {
        "Content-Type": file.contentType,
        "Content-Length": String(file.size),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": isImage ? "public, max-age=31536000, immutable" : "private, no-store",
        ...(isImage ? {} : { "Content-Disposition": "inline" }),
      },
    });
  } catch (err) {
    console.log("[files_GET]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
