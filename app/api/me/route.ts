import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { handle } from "@/lib/api";
import { asUser } from "@/lib/asUser";
import { isReady } from "@/lib/accountSetup";
import { getRole } from "@/lib/roles";

/** What the menu needs: the person's role, whether their account is set up, and how many notifications they haven't read. */
export const GET = (req: NextRequest) =>
  handle("ME", async () => {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ role: null, unread: 0, isReady: true });
    const unread = await asUser(userId, (tx) => tx.notification.count({ where: { userId, readAt: null } }));
    // The menu asks for this on every page, so skip the role lookup when it isn't needed
    if (req.nextUrl.searchParams.get("only") === "unread") return NextResponse.json({ unread });
    const [role, ready] = await Promise.all([getRole(), isReady(userId)]);
    return NextResponse.json({ role, unread, isReady: ready });
  });
