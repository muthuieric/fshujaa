import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { eraseAccount, exportAccount } from "@/lib/account";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    return new NextResponse(JSON.stringify(await exportAccount(userId), null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="my-f-shujaa-data.json"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.log("[ACCOUNT_GET]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse("Unauthorized", { status: 401 });
    if ((await req.json().catch(() => null))?.confirm !== "DELETE") return new NextResponse("Type DELETE to confirm", { status: 400 });

    // Students depend on an instructor's courses, so those accounts are closed by hand
    if ((await db.course.count({ where: { instructorId: userId } })) > 0) {
      return new NextResponse("You have courses on F-Shujaa, so contact us to close your account.", { status: 400 });
    }

    await eraseAccount(userId);
    await (await clerkClient()).users.deleteUser(userId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.log("[ACCOUNT_DELETE]", err);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
