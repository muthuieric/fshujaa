import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getCourseWithAccess } from "@/lib/access";
import { ensureEnrollment } from "@/lib/learning";

export const POST = async (req: NextRequest, props: { params: Promise<{ courseId: string }> }) => {
  const params = await props.params;
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });

    const access = await getCourseWithAccess(userId, params.courseId);
    if (!access) return new NextResponse("Course Not Found", { status: 404 });
    if (!access.isFree) return new NextResponse("Payment required", { status: 402 });

    return NextResponse.json(await ensureEnrollment(userId, params.courseId));
  } catch (err) {
    console.log("[enroll_POST]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
};
