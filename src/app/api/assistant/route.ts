import { NextResponse } from "next/server";

export const runtime = "nodejs";

type HistoryItem = { role: "user" | "assistant"; content: string };
const languageNames: Record<string, string> = {
  "te-IN": "Telugu",
  "hi-IN": "Hindi",
  "en-IN": "Indian English",
};

export async function POST(request: Request) {
  let payload: { message?: unknown; language?: unknown; history?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Please send a valid message." }, { status: 400 });
  }

  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  const language = typeof payload.language === "string" ? payload.language : "te-IN";
  if (!message || message.length > 4000) {
    return NextResponse.json({ error: "Your message must be between 1 and 4,000 characters." }, { status: 400 });
  }
  if (!(language in languageNames)) {
    return NextResponse.json({ error: "Please choose Telugu, Hindi or English." }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      error: "The AI engine isn't connected yet. Voice capture and spoken playback are available in supported browsers, but intelligent replies need an AI provider key. NEUTRON has not sent your message to an AI service.",
    }, { status: 503 });
  }

  const history = Array.isArray(payload.history)
    ? (payload.history as HistoryItem[])
        .filter((item) => item && (item.role === "user" || item.role === "assistant") && typeof item.content === "string")
        .slice(-8)
        .map((item) => ({ role: item.role, content: item.content.slice(0, 4000) }))
    : [];

  try {
    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content: `You are NEUTRON, a friendly, accessible AI assistant. Respond in ${languageNames[language]}. Use simple, respectful language, explain unfamiliar ideas clearly, and adapt to the user's apparent level without being patronising. If the user writes in another language, follow their language when appropriate. Never claim to perform actions you have not performed. Be clear about uncertainty and advise human help for high-stakes medical, legal, financial or safety matters. Do not ask for unnecessary personal information.`,
          },
          ...history,
          { role: "user", content: message },
        ],
        temperature: 0.6,
        max_tokens: 700,
      }),
      cache: "no-store",
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json({ error: "The AI service couldn't complete that request. Please try again later." }, { status: 502 });
    }
    const answer = data.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return NextResponse.json({ error: "The AI service returned an empty answer. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ answer: answer.trim() }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "NEUTRON couldn't reach its AI service. Please check your connection and try again." }, { status: 502 });
  }
}
