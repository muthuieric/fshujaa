import { NextRequest, NextResponse } from "next/server";
import { confirmPayment } from "@/lib/payments";
import { isPaystackWebhook } from "@/lib/paystack";
import { errorResponse } from "@/lib/api";

export const POST = async (req: NextRequest) => {
  const rawBody = await req.text();
  if (!isPaystackWebhook(rawBody, req.headers)) {
    return new NextResponse("Invalid signature", { status: 401 });
  }

  try {
    const event = JSON.parse(rawBody);
    if (event.event === "charge.success" && event.data?.reference) {
      await confirmPayment(String(event.data.reference));
    }
    return new NextResponse("Success", { status: 200 });
  } catch (err) {
    // An error response makes Paystack send the event again later
    return errorResponse("payments_webhook_POST", err);
  }
};
