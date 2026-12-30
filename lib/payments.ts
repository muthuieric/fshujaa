import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { verifyTransaction } from "@/lib/paystack";

/**
 * Asks Paystack whether a payment went through and, if so, unlocks the course.
 * The webhook and the student's return to the site both call this, so it must be safe to repeat.
 */
export async function confirmPayment(reference: string) {
  const payment = await db.payment.findUnique({ where: { reference } });
  if (!payment || !payment.courseId) return null;
  const { studentId, courseId } = payment;
  if (payment.status === "SUCCESS") return { courseId, status: "SUCCESS" as const };
  // Paystack still knows about the original payment, but it must not unlock the course again
  if (payment.status !== "PENDING") return { courseId, status: "REFUNDED" as const };

  const transaction = await verifyTransaction(reference);

  if (transaction.status !== "success") {
    const failed = ["failed", "abandoned", "reversed"].includes(transaction.status);
    return { courseId, status: failed ? ("FAILED" as const) : ("PENDING" as const) };
  }
  if (transaction.amount !== payment.amount || transaction.currency !== payment.currency) {
    console.error("[confirmPayment] Amount doesn't match", reference);
    return { courseId, status: "FAILED" as const };
  }

  const isFirst = await db.$transaction(async (tx) => {
    const { count } = await tx.payment.updateMany({
      where: { reference, status: "PENDING" },
      data: { status: "SUCCESS", paidAt: new Date() },
    });
    // Someone else confirmed it, or it has been refunded since
    if (count === 0) return false;
    await tx.purchase.createMany({ data: [{ customerId: studentId, courseId }], skipDuplicates: true });
    await tx.enrollment.createMany({ data: [{ studentId, courseId }], skipDuplicates: true });
    return true;
  });

  if (isFirst) {
    await createNotification({
      userId: studentId,
      type: "PURCHASE",
      title: "Enrollment confirmed",
      body: "Your course purchase was successful and you are enrolled.",
      link: `/courses/${courseId}/overview`,
      metadata: { courseId },
    });
  }

  return { courseId, status: "SUCCESS" as const };
}
