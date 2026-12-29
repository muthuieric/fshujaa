import { db } from "@/lib/db";

export const aiEnabled = () => !!process.env.OPENAI_API_KEY;

export const AI_LIMIT_MESSAGE = "You've reached today's AI limit. Try again tomorrow.";

/** Counts one request. Returns false once someone has used up their requests for the day. */
export async function takeAiRequest(userId: string) {
  const limit = Number(process.env.AI_DAILY_LIMIT) || 20;
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });
  const { count } = await db.aiUsage.upsert({
    where: { userId_day: { userId, day } },
    update: { count: { increment: 1 } },
    create: { userId, day, count: 1 },
  });
  return count <= limit;
}

type Msg = { role: "user" | "assistant" | "system"; content: string };

export async function generateAIResponse(messages: Msg[]) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  if (!apiKey) throw new Error("OPENAI_API_KEY is not set");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages, temperature: 0.3, max_tokens: 700 }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`AI request failed: ${err}`);
  }
  const data = await res.json();
  return { text: data.choices?.[0]?.message?.content || "No response generated." };
}

export async function summarizeText(text: string) {
  const clipped = text.slice(0, 12000);
  const { text: summary } = await generateAIResponse([
    { role: "system", content: "Summarize course material clearly for learners. Use concise bullet points and key takeaways." },
    { role: "user", content: `Summarize this content:\n\n${clipped}` },
  ]);
  return summary;
}
