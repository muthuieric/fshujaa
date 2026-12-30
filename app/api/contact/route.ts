import { randomUUID } from "node:crypto";
import { after, NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { mainAdminEmails } from "@/lib/adminEmails";
import { handle, refuse } from "@/lib/api";
import { db } from "@/lib/db";
import { channels, sendEmail } from "@/lib/messaging";
import { limitRequests, visitorKey } from "@/lib/rateLimit";
import { siteUrl } from "@/lib/site";

const schema = z.object({
  name: z.string().trim().min(2, "Add your name").max(120),
  email: z.email("Enter a valid email").max(200),
  phone: z.string().trim().max(30).optional(),
  message: z.string().trim().min(10, "Write a little more").max(5000),
  // People never see this box. Programs that fill in every box give themselves away
  website: z.string().optional(),
});

export const POST = (req: NextRequest) =>
  handle("CONTACT_POST", async () => {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return refuse(parsed.error.issues[0].message, 400);
    const { website, phone, ...values } = parsed.data;
    if (website) return NextResponse.json({ ok: true });
    await limitRequests("contact", visitorKey(req));

    await db.contact.create({ data: { ...values, phone: phone || null } });
    if (channels().email && mainAdminEmails().length > 0) {
      after(() =>
        sendEmail({
          to: mainAdminEmails(),
          subject: `F-Shujaa: message from ${values.name}`,
          text: `${values.message}\n\n${values.name}\n${values.email}${phone ? `\n${phone}` : ""}\n\nAll messages: ${siteUrl()}/admin/messages`,
          idempotencyKey: randomUUID(),
        }).catch((err) => console.error("[CONTACT_POST] Couldn't email the admins", err))
      );
    }
    return NextResponse.json({ ok: true });
  });
