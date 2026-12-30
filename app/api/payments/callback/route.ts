import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { confirmPayment } from "@/lib/payments";

/** Paystack sends students here after they pay or cancel. */
export const GET = async (req: NextRequest) => {
  const reference = req.nextUrl.searchParams.get("reference") || "";
  let result: { courseId: string; status: string } | null = null;

  try {
    result = await confirmPayment(reference);
  } catch (err) {
    // The webhook can still confirm it, so tell the student it's pending
    console.log("[payments_callback_GET]", err);
    const payment = await db.payment.findUnique({ where: { reference } }).catch(() => null);
    if (payment?.courseId) result = { courseId: payment.courseId, status: "PENDING" };
  }

  const path = result
    ? `/courses/${result.courseId}/overview?payment=${result.status.toLowerCase()}`
    : "/learning";
  return NextResponse.redirect(new URL(path, req.nextUrl.origin));
};
