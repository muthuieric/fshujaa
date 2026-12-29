const emailReady = () => !!process.env.RESEND_API_KEY && !!process.env.EMAIL_FROM;
const smsReady = () => !!process.env.AT_API_KEY && !!process.env.AT_USERNAME;

export const channels = () => ({ email: emailReady(), sms: smsReady() });

export async function sendEmail(message: { to: string; subject: string; text: string; unsubscribeUrl: string; idempotencyKey: string }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": message.idempotencyKey,
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: message.to,
      subject: message.subject,
      text: message.text,
      headers: {
        "List-Unsubscribe": `<${message.unsubscribeUrl}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    }),
  });
  if (!res.ok) throw new Error(`Email failed (${res.status}): ${(await res.text()).slice(0, 200)}`);
}

export async function sendSms(to: string, message: string) {
  const username = process.env.AT_USERNAME!;
  const host = username === "sandbox" ? "api.sandbox.africastalking.com" : "api.africastalking.com";
  const body = new URLSearchParams({ username, to, message });
  if (process.env.AT_SENDER_ID) body.set("from", process.env.AT_SENDER_ID);

  const res = await fetch(`https://${host}/version1/messaging`, {
    method: "POST",
    headers: { apiKey: process.env.AT_API_KEY!, Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) throw new Error(`SMS failed (${res.status})`);
  const status = (await res.json())?.SMSMessageData?.Recipients?.[0]?.status;
  if (status !== "Success") throw new Error(`SMS not accepted: ${status || "no recipient"}`);
}
