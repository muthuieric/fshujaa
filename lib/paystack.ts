import { createHmac, timingSafeEqual } from "crypto";

const API = "https://api.paystack.co";

/** Paystack clearly refused, so nothing happened. */
export class PaystackRefusal extends Error {}

async function request<T>(path: string, init?: { method: string; body: string }): Promise<T> {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error("PAYSTACK_SECRET_KEY is not set");

  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    cache: "no-store",
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.status) {
    // A 4xx answer means Paystack understood and said no. Anything else leaves the outcome unknown
    if (res.status >= 400 && res.status < 500 && ![408, 409].includes(res.status) && json?.message) throw new PaystackRefusal(String(json.message));
    throw new Error(`Paystack request failed (${res.status}): ${json?.message || "no message"}`);
  }
  return json.data;
}

/** `amount` is in cents: KES 100 is 10000. */
export const startTransaction = (input: {
  email: string;
  amount: number;
  currency: string;
  reference: string;
  callback_url: string;
}) =>
  request<{ authorization_url: string }>("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({ ...input, amount: String(input.amount) }),
  });

export const verifyTransaction = (reference: string) =>
  request<{ status: string; amount: number; currency: string; reference: string }>(
    `/transaction/verify/${encodeURIComponent(reference)}`
  );

/** Refunds a whole transaction. Leaving the amount out means all of it. */
export const createRefund = (reference: string, note: string) =>
  request<{ status: string }>("/refund", { method: "POST", body: JSON.stringify({ transaction: reference, merchant_note: note }) });

const hmacMatches = (key: string, body: string, signature: string) => {
  const expected = Buffer.from(createHmac("sha512", key).update(body).digest("hex"));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
};

/** Checks that a webhook came from Paystack. See https://paystack.com/docs/payments/webhooks/ */
export function isPaystackWebhook(rawBody: string, headers: Headers) {
  const webhookSecret = process.env.PAYSTACK_WEBHOOK_SECRET;
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  // Header looks like: t=<seconds>,v1=<key id>:<signature>,v1=...
  const signature = headers.get("paystack-signature");
  if (webhookSecret && signature) {
    const parts = signature.split(",").map((part) => part.trim());
    const time = parts.find((part) => part.startsWith("t="))?.slice(2) || "";
    if (!(Math.abs(Date.now() / 1000 - Number(time)) <= 300)) return false;
    return parts
      .filter((part) => part.startsWith("v1="))
      .some((part) => hmacMatches(webhookSecret, `${time}.${rawBody}`, part.slice(part.indexOf(":") + 1)));
  }

  // Older header, signed with the secret key
  const legacy = headers.get("x-paystack-signature");
  return !!secretKey && !!legacy && hmacMatches(secretKey, rawBody, legacy);
}
