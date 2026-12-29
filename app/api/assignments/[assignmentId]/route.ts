import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getInstructorId } from "@/lib/roles";
import { assignmentSchema } from "@/lib/validation";

type Props = { params: Promise<{ assignmentId: string }> };

export async function PUT(req: NextRequest, props: Props) {
  try {
    const { assignmentId } = await props.params;
    const userId = await getInstructorId();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const parsed = assignmentSchema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse(parsed.error.issues[0].message, { status: 400 });

    const { count } = await db.assignment.updateMany({
      where: { id: assignmentId, course: { instructorId: userId } },
      data: parsed.data,
    });
    if (count === 0) return new NextResponse("Assignment Not Found", { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.log("[ASSIGNMENT_PUT]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: Props) {
  try {
    const { assignmentId } = await props.params;
    const userId = await getInstructorId();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const { count } = await db.assignment.deleteMany({ where: { id: assignmentId, course: { instructorId: userId } } });
    if (count === 0) return new NextResponse("Assignment Not Found", { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.log("[ASSIGNMENT_DELETE]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
