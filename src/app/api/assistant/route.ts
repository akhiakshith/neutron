import { NextResponse } from "next/server";

export const runtime = "nodejs";

type HistoryItem = { role: "user" | "assistant"; content: string };
const languageNames: Record<string, string> = {
  "te-IN": "Telugu",
  "hi-IN": "Hindi",
  "en-IN": "Indian English",
};

const jsonHeaders = { "Cache-Control": "no-store, max-age=0", "X-Content-Type-Options": "nosniff" };

export async function POST(request: Request) {
  const requestOrigin = request.headers.get("origin");
  const requestHost = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (requestOrigin && requestHost) {
    try {
      if (new URL(requestOrigin).host !== requestHost) {
        return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403, headers: jsonHeaders });
      }
    } catch {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403, headers: jsonHeaders });
    }
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json({ error: "Content-Type must be application/json." }, { status: 415, headers: jsonHeaders });
  }
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > 24_000) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413, headers: jsonHeaders });
  }

  let payload: { message?: unknown; language?: unknown; history?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Please send a valid message." }, { status: 400, headers: jsonHeaders });
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400, headers: jsonHeaders });
  }

  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  const language = typeof payload.language === "string" ? payload.language : "te-IN";
  if (!message || message.length > 4000) {
    return NextResponse.json({ error: "Your message must be between 1 and 4,000 characters." }, { status: 400, headers: jsonHeaders });
  }
  if (!Object.hasOwn(languageNames, language)) {
    return NextResponse.json({ error: "Please choose Telugu, Hindi or English." }, { status: 400, headers: jsonHeaders });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      error: "The AI engine isn't connected yet. Voice capture and spoken playback are available in supported browsers, but intelligent replies need an AI provider key. NEUTRON has not sent your message to an AI service.",
    }, { status: 503, headers: jsonHeaders });
  }

  const rawHistory = Array.isArray(payload.history) ? payload.history.slice(-8) : [];
  const history: HistoryItem[] = rawHistory.flatMap((item): HistoryItem[] => {
    if (!item || typeof item !== "object") return [];
    const candidate = item as Record<string, unknown>;
    if ((candidate.role !== "user" && candidate.role !== "assistant") || typeof candidate.content !== "string") return [];
    return [{ role: candidate.role, content: candidate.content.slice(0, 1500) }];
  });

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
      signal: AbortSignal.timeout(20_000),
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json({ error: "The AI service couldn't complete that request. Please try again later." }, { status: 502, headers: jsonHeaders });
    }
    const answer = data.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return NextResponse.json({ error: "The AI service returned an empty answer. Please try again." }, { status: 502, headers: jsonHeaders });
    }
    return NextResponse.json({ answer: answer.trim() }, { headers: jsonHeaders });
  } catch {
    return NextResponse.json({ error: "NEUTRON couldn't reach its AI service. Please check your connection and try again." }, { status: 502, headers: jsonHeaders });
  }
}
