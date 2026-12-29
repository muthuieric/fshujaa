import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { issueCertificateIfEligible } from "@/lib/learning";

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");
    if (courseId) {
      const cert = await db.certificate.findUnique({ where: { studentId_courseId: { studentId: userId, courseId } } });
      return NextResponse.json(cert);
    }
    const certs = await db.certificate.findMany({ where: { studentId: userId }, orderBy: { issuedAt: "desc" } });
    return NextResponse.json(certs);
  } catch (err) {
    console.log("[CERTIFICATES_GET]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const { courseId } = await req.json();
    if (!courseId) return new NextResponse("Missing courseId", { status: 400 });
    const cert = await issueCertificateIfEligible(userId, courseId);
    if (!cert) return new NextResponse("Not eligible", { status: 400 });
    return NextResponse.json(cert);
  } catch (err) {
    console.log("[CERTIFICATES_POST]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
