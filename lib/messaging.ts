import { randomUUID } from "node:crypto";

const emailReady = () => !!process.env.RESEND_API_KEY && !!process.env.EMAIL_FROM;
const smsReady = () => !!process.env.AT_API_KEY && !!process.env.AT_USERNAME;

export const channels = () => ({ email: emailReady(), sms: smsReady() });

type Email = {
  to: string | string[];
  subject: string;
  text: string;
  /** For emails people can opt out of. Leave it out for ones they need, such as a request for consent. */
  unsubscribeUrl?: string;
};

const toResend = ({ to, subject, text, unsubscribeUrl }: Email) => ({
  from: process.env.EMAIL_FROM,
  to,
  // A line break in a title mustn't break the email
  subject: subject.replace(/\s+/g, " ").slice(0, 200),
  text,
  ...(unsubscribeUrl ? { headers: { "List-Unsubscribe": `<${unsubscribeUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } } : {}),
});

async function postToResend(path: string, body: unknown, idempotencyKey: string) {
  const res = await fetch(`https://api.resend.com/${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Email failed (${res.status}): ${(await res.text()).slice(0, 200)}`);
}

export const sendEmail = ({ idempotencyKey, ...email }: Email & { idempotencyKey: string }) => postToResend("emails", toResend(email), idempotencyKey);

/** Sends many emails, 100 at a time, which is Resend's limit for one request. */
export async function sendEmails(emails: Email[]) {
  for (let i = 0; i < emails.length; i += 100) await postToResend("emails/batch", emails.slice(i, i + 100).map(toResend), randomUUID());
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
