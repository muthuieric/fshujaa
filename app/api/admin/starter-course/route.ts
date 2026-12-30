import { put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { handle, refuse } from "@/lib/api";
import { recordAction } from "@/lib/audit";
import { db } from "@/lib/db";
import { saveLocalFile, usesLocalFiles } from "@/lib/localFiles";
import { requirePermission } from "@/lib/roles";
import { addStarterCourse, starterPicture } from "@/lib/starterCourse/add";
import { course } from "@/lib/starterCourse/content";

/** The course works without its picture, so a storage problem doesn't stop it from being added. */
async function savePicture(origin: string) {
  try {
    const res = await fetch(new URL("/web_development.jpg", origin));
    if (!res.ok) throw new Error(`The picture didn't load (${res.status})`);
    const picture = await res.arrayBuffer();
    if (usesLocalFiles()) await saveLocalFile(starterPicture, picture);
    else await put(starterPicture, picture, { access: "private", contentType: "image/jpeg", addRandomSuffix: false, allowOverwrite: true });
    return `/api/files/${starterPicture}`;
  } catch (err) {
    console.log("[starter_course_picture]", err);
    return null;
  }
}

/** Publishes the ready-made beginner course, with the admin who asked as its instructor. */
export const POST = (req: NextRequest) =>
  handle("ADMIN_STARTER_COURSE_POST", async () => {
    const actorId = await requirePermission("approvals:manage");
    if (await db.course.findUnique({ where: { id: course.id }, select: { id: true } })) return refuse("This course is already on the site", 409);

    const imageUrl = await savePicture(req.nextUrl.origin);
    const added = await db.$transaction(async (tx) => {
      const added = await addStarterCourse(tx, actorId, imageUrl);
      if (added) await recordAction(actorId, "course.starter", added.title, tx);
      return added;
      // Many small inserts, which take a while when the database is far away
    }, { timeout: 20_000 });
    if (!added) return refuse("Its category or level is missing, so it can't be added", 400);
    return NextResponse.json({ id: added.id, hasPicture: !!imageUrl });
  });
