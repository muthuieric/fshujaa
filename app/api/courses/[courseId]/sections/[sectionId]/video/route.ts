import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getInstructorId } from "@/lib/roles";
import { deleteVideo, mux } from "@/lib/video";
import { errorResponse } from "@/lib/api";

type Props = { params: Promise<{ courseId: string; sectionId: string }> };

async function findOwnSection(props: Props) {
  const { courseId, sectionId } = await props.params;
  const userId = await getInstructorId();
  if (!userId) return null;
  return db.section.findUnique({ where: { id: sectionId, courseId, course: { instructorId: userId } } });
}

/** Starts an upload. The browser then sends the video straight to Mux. */
export async function POST(req: NextRequest, props: Props) {
  try {
    const section = await findOwnSection(props);
    if (!section) return new NextResponse("Section Not Found", { status: 404 });

    const { captions } = await req.json().catch(() => ({ captions: false }));
    const upload = await mux().video.uploads.create({
      cors_origin: req.nextUrl.origin,
      new_asset_settings: { playback_policy: ["public"], passthrough: section.id,
        // Mux writes these from the speech. It has no Kiswahili, so instructors choose when to use it
        ...(captions === true ? { inputs: [{ generated_subtitles: [{ language_code: "en", name: "English" }] }] } : {}),
      },
    });
    return NextResponse.json({ uploadId: upload.id, url: upload.url });
  } catch (err) {
    return errorResponse("video_POST", err);
  }
}

/** Attaches a finished upload to the lesson. Answers 202 while Mux is still receiving it. */
export async function PUT(req: NextRequest, props: Props) {
  try {
    const section = await findOwnSection(props);
    if (!section) return new NextResponse("Section Not Found", { status: 404 });

    const { uploadId } = await req.json();
    if (typeof uploadId !== "string") return new NextResponse("Missing uploadId", { status: 400 });

    const upload = await mux().video.uploads.retrieve(uploadId);
    if (upload.new_asset_settings?.passthrough !== section.id) return new NextResponse("Forbidden", { status: 403 });
    if (upload.status === "waiting") return NextResponse.json({ ready: false }, { status: 202 });
    if (!upload.asset_id) return new NextResponse("The upload failed. Try again.", { status: 400 });

    const asset = await mux().video.assets.retrieve(upload.asset_id);
    await deleteVideo(section.id);
    await db.muxData.create({
      data: { sectionId: section.id, assetId: asset.id, playbackId: asset.playback_ids?.[0]?.id },
    });
    return NextResponse.json({ ready: true });
  } catch (err) {
    return errorResponse("video_PUT", err);
  }
}

export async function DELETE(req: NextRequest, props: Props) {
  try {
    const section = await findOwnSection(props);
    if (!section) return new NextResponse("Section Not Found", { status: 404 });
    await deleteVideo(section.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse("video_DELETE", err);
  }
}
