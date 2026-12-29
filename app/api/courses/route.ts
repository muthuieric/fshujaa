import { db } from "@/lib/db";
import { getInstructorId } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";

export const POST = async (req: NextRequest) => {
  try {
    const userId = await getInstructorId();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const { title, categoryId, subCategoryId } = await req.json()

    const newCourse = await db.course.create({
      data: {
        title,
        categoryId,
        subCategoryId,
        instructorId: userId
      }
    })

    return NextResponse.json(newCourse, {status: 200 })
  } catch (err) {
    return errorResponse("courses_POST", err);
  }
}