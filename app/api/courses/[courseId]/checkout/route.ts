import { randomUUID } from "crypto";
import { currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

import { getCourseWithAccess } from "@/lib/access";
import { db } from "@/lib/db";
import { CURRENCY } from "@/lib/formatPrice";
import { startTransaction } from "@/lib/paystack";
import { errorResponse } from "@/lib/api";
import { requireReady } from "@/lib/accountSetup";
import { limitRequests } from "@/lib/rateLimit";

export const POST = async (
  req: NextRequest,
  props: { params: Promise<{ courseId: string }> }) => {
  const params = await props.params;
  try {
    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress || user?.emailAddresses?.[0]?.emailAddress;

    if (!user || !email) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    await limitRequests("checkout", user.id);
    await requireReady(user.id);

    const access = await getCourseWithAccess(user.id, params.courseId);

    if (!access) {
      return new NextResponse("Course Not Found", { status: 404 });
    }

    // Free, already bought, or the student's own course
    if (access.hasAccess) {
      return new NextResponse("You already have access to this course", { status: 400 });
    }

    const payment = await db.payment.create({
      data: {
        reference: `fs-${randomUUID()}`,
        studentId: user.id,
        courseId: access.course.id,
        courseTitle: access.course.title,
        amount: Math.round(access.course.price! * 100),
        currency: CURRENCY,
      },
    });

    const { authorization_url } = await startTransaction({
      email,
      amount: payment.amount,
      currency: payment.currency,
      reference: payment.reference,
      callback_url: `${req.nextUrl.origin}/api/payments/callback`,
    });

    return NextResponse.json({ url: authorization_url });
  } catch (err) {
    return errorResponse("courseId_checkout_POST", err);
  }
};
