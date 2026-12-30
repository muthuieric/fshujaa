import { NextResponse } from "next/server";
import { handle } from "@/lib/api";
import { recordAction } from "@/lib/audit";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/roles";
import { addSampleData, removeSampleData } from "@/lib/sampleData/add";

export const maxDuration = 60;

export const POST = () =>
  handle("ADMIN_SAMPLE_DATA_POST", async () => {
    const actorId = await requirePermission("approvals:manage");
    await addSampleData(db, actorId);
    await recordAction(actorId, "sample.added", "Sample courses and items");
    return NextResponse.json({ ok: true });
  });

export const DELETE = () =>
  handle("ADMIN_SAMPLE_DATA_DELETE", async () => {
    const actorId = await requirePermission("approvals:manage");
    const kept = await removeSampleData(db, actorId);
    await recordAction(actorId, "sample.removed", kept > 0 ? `Kept ${kept} with students in them` : "Everything");
    return NextResponse.json({ kept });
  });
