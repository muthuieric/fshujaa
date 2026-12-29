type Msg = { role: "user" | "assistant" | "system"; content: string };

export async function generateAIResponse(messages: Msg[]) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  if (!apiKey) {
    const last = [...messages].reverse().find((m) => m.role === "user")?.content || "";
    return {
      text:
        "AI is not configured (missing OPENAI_API_KEY). Based on available course materials, focus on the lesson summary, key terms, and practice questions. Your question: " +
        last,
      configured: false,
    };
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages, temperature: 0.3 }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`AI request failed: ${err}`);
  }
  const data = await res.json();
  return { text: data.choices?.[0]?.message?.content || "No response generated.", configured: true };
}

export async function summarizeText(text: string) {
  const clipped = text.slice(0, 12000);
  const { text: summary } = await generateAIResponse([
    { role: "system", content: "Summarize course material clearly for learners. Use concise bullet points and key takeaways." },
    { role: "user", content: `Summarize this content:\n\n${clipped}` },
  ]);
  return summary;
}
