import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { asUser } from "@/lib/asUser";
import { issueCertificateIfEligible } from "@/lib/learning";
import { errorResponse } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");
    if (courseId) {
      const cert = await asUser(userId, (tx) => tx.certificate.findUnique({ where: { studentId_courseId: { studentId: userId, courseId } } }));
      return NextResponse.json(cert);
    }
    const certs = await asUser(userId, (tx) => tx.certificate.findMany({ where: { studentId: userId }, orderBy: { issuedAt: "desc" }, take: 100 }));
    return NextResponse.json(certs);
  } catch (err) {
    return errorResponse("CERTIFICATES_GET", err);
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
    return errorResponse("CERTIFICATES_POST", err);
  }
}
