import { HttpError } from "@/lib/api";
import { db } from "@/lib/db";
import { emailAbout } from "@/lib/eventEmail";
import { createNotification } from "@/lib/notifications";
import { createRefund, PaystackRefusal, verifyTransaction } from "@/lib/paystack";

/** Sends the whole payment back and closes the course to the student. Never call this twice for one click. */
export async function startRefund(paymentId: string, reason: string) {
  // Claims the payment first, so two admins can't refund it at the same time
  const { count } = await db.payment.updateMany({ where: { id: paymentId, status: "SUCCESS" }, data: { status: "REFUND_PENDING", refundReason: reason } });
  if (count === 0) throw new HttpError(409, "This payment can't be refunded, or a refund has already started");
  const payment = await db.payment.findUniqueOrThrow({ where: { id: paymentId } });

  try {
    await createRefund(payment.reference, reason);
  } catch (err) {
    if (err instanceof PaystackRefusal) {
      await db.payment.update({ where: { id: paymentId }, data: { status: "SUCCESS", refundReason: null } });
      throw new HttpError(400, `Paystack refused the refund: ${err.message}`);
    }
    // No clear answer, so the money may be on its way. Trying again could be refused or refund twice
    throw new HttpError(503, "Paystack didn't answer. The refund may have started, so check your Paystack dashboard before trying anything else.");
  }
  await closeCourse(payment);
  return payment;
}

async function closeCourse({ studentId, courseId }: { studentId: string; courseId: string | null }) {
  if (!courseId) return;
  await db.$transaction([
    db.purchase.deleteMany({ where: { customerId: studentId, courseId } }),
    db.enrollment.deleteMany({ where: { studentId, courseId } }),
  ]);
}

/** Records how a refund ended. Safe to repeat. */
export async function finishRefund(reference: string, result: "PROCESSED" | "FAILED", amount?: number) {
  const payment = await db.payment.findUnique({ where: { reference } });
  // Part of the money can be sent back from the Paystack dashboard. The student keeps the course then
  if (!payment || (amount !== undefined && amount < payment.amount)) return;
  const { studentId, courseId, courseTitle } = payment;

  if (result === "PROCESSED") {
    // Refunds made in the Paystack dashboard arrive here too
    const { count } = await db.payment.updateMany({ where: { reference, status: { in: ["SUCCESS", "REFUND_PENDING"] } }, data: { status: "REFUNDED", refundedAt: new Date() } });
    if (count === 0) return;
    await closeCourse(payment);
    const event = { title: "Your payment was refunded", body: courseTitle, link: "/settings/payments" };
    await createNotification({ userId: studentId, type: "PURCHASE", ...event });
    emailAbout([studentId], event);
    return;
  }

  // The money stayed with us, so the student gets the course back
  const { count } = await db.payment.updateMany({ where: { reference, status: "REFUND_PENDING" }, data: { status: "SUCCESS" } });
  if (count === 0 || !courseId) return;
  await db.$transaction([
    db.purchase.createMany({ data: [{ customerId: studentId, courseId }], skipDuplicates: true }),
    db.enrollment.createMany({ data: [{ studentId, courseId }], skipDuplicates: true }),
  ]);
}

/** Asks Paystack how a refund is going, in case its message to us got lost. */
export async function checkRefund(paymentId: string) {
  const payment = await db.payment.findUnique({ where: { id: paymentId, status: "REFUND_PENDING" } });
  if (!payment) throw new HttpError(404, "Not Found");
  const { status } = await verifyTransaction(payment.reference);
  if (status === "reversed") await finishRefund(payment.reference, "PROCESSED");
  return status;
}
