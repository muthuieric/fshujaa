import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handle } from "@/lib/api";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/roles";

type Props = { params: Promise<{ messageId: string }> };
const readId = async (props: Props) => z.coerce.number().int().parse((await props.params).messageId);

export const PATCH = (req: NextRequest, props: Props) =>
  handle("MESSAGE_PATCH", async () => {
    await requirePermission("messages:manage");
    const { isHandled } = z.object({ isHandled: z.boolean() }).parse(await req.json());
    await db.contact.update({ where: { id: await readId(props) }, data: { handledAt: isHandled ? new Date() : null } });
    return NextResponse.json({ ok: true });
  });

export const DELETE = (req: NextRequest, props: Props) =>
  handle("MESSAGE_DELETE", async () => {
    await requirePermission("messages:manage");
    await db.contact.delete({ where: { id: await readId(props) } });
    return NextResponse.json({ ok: true });
  });
