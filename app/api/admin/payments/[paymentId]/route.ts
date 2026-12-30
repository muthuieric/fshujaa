import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handle, refuse } from "@/lib/api";
import { recordAction } from "@/lib/audit";
import { checkRefund, startRefund } from "@/lib/refunds";
import { requirePermission } from "@/lib/roles";

type Props = { params: Promise<{ paymentId: string }> };
const schema = z.object({ reason: z.string().trim().min(3, "Say why you're refunding this").max(500) });

/** Refunds the whole payment. */
export const POST = (req: NextRequest, props: Props) =>
  handle("REFUND_POST", async () => {
    const actorId = await requirePermission("payments:manage");
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return refuse(parsed.error.issues[0].message, 400);
    const payment = await startRefund((await props.params).paymentId, parsed.data.reason);
    await recordAction(actorId, "payment.refunded", `${payment.reference}, ${payment.courseTitle}: ${parsed.data.reason}`);
    return NextResponse.json({ ok: true });
  });

/** Checks a refund that's on its way. */
export const PATCH = (req: NextRequest, props: Props) =>
  handle("REFUND_PATCH", async () => {
    await requirePermission("payments:manage");
    return NextResponse.json({ status: await checkRefund((await props.params).paymentId) });
  });
