import { NextResponse } from "next/server";

export const runtime = "nodejs";

type HistoryItem = { role: "user" | "assistant"; content: string };
const languageNames: Record<string, string> = {
  "te-IN": "Telugu",
  "hi-IN": "Hindi",
  "en-IN": "Indian English",
};
const jsonHeaders = {
  "Cache-Control": "no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
};

// Best-effort per-instance abuse control. Serverless instances do not share this
// state; configure a distributed limiter before opening the API to public traffic.
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const requestCounts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientIp = request.headers.get("x-real-ip") || forwardedFor?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const current = requestCounts.get(clientIp);
  if (!current || current.resetAt <= now) {
    requestCounts.set(clientIp, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    if (requestCounts.size > 5_000) {
      for (const [key, value] of requestCounts) {
        if (value.resetAt <= now) requestCounts.delete(key);
      }
      while (requestCounts.size > 5_000) {
        const oldestKey = requestCounts.keys().next().value;
        if (oldestKey === undefined) break;
        requestCounts.delete(oldestKey);
      }
    }
    return { allowed: true, retryAfter: 0 };
  }
  if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
  }
  current.count += 1;
  return { allowed: true, retryAfter: 0 };
}

function responseError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers: jsonHeaders });
}

async function runCloudflare(messages: { role: string; content: string }[]) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!accountId || !token) return null;

  const model = process.env.CLOUDFLARE_AI_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
  const upstream = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${encodeURIComponent(model)}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messages, max_tokens: 700, temperature: 0.6 }),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    },
  );
  const data = await upstream.json();
  if (!upstream.ok || data.success === false) {
    throw new Error("The free AI provider could not complete this request. Check its quota and configuration.");
  }
  const answer = data.result?.response ?? data.result?.choices?.[0]?.message?.content;
  return typeof answer === "string" ? answer.trim() : "";
}

async function runGemini(messages: { role: string; content: string }[]) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
  const contents = messages.filter((item) => item.role !== "system").map((item) => ({
    role: item.role === "assistant" ? "model" : "user",
    parts: [{ text: item.content }],
  }));
  const systemInstruction = messages.find((item) => item.role === "system")?.content;
  const upstream = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction || "You are NEUTRON, a helpful assistant." }] },
        contents,
        generationConfig: { temperature: 0.6, maxOutputTokens: 700 },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    },
  );
  const data = await upstream.json();
  if (!upstream.ok) {
    throw new Error("The configured AI provider could not complete this request. Check its quota and configuration.");
  }
  return data.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || "").join("").trim() || "";
}

export async function POST(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return responseError("Cross-site requests are not allowed.", 403);
  }

  const requestOrigin = request.headers.get("origin");
  const requestHost = (request.headers.get("x-forwarded-host") || request.headers.get("host") || "").toLowerCase();
  if (requestOrigin) {
    try {
      const origin = new URL(requestOrigin);
      if (!requestHost || origin.host.toLowerCase() !== requestHost || !["https:", "http:"].includes(origin.protocol)) {
        return responseError("Request origin is not allowed.", 403);
      }
    } catch {
      return responseError("Invalid request origin.", 403);
    }
  }
  if (requestOrigin && requestHost) {
    try {
      if (new URL(requestOrigin).host !== requestHost) return responseError("Request origin is not allowed.", 403);
    } catch {
      return responseError("Invalid request origin.", 403);
    }
  }

  const rateLimit = checkRateLimit(request);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait before trying again." },
      { status: 429, headers: { ...jsonHeaders, "Retry-After": String(rateLimit.retryAfter) } },
    );
  }

  if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
    return responseError("Content-Type must be application/json.", 415);
  }
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > 24_000) return responseError("Request is too large.", 413);

  let payload: { message?: unknown; language?: unknown; history?: unknown };
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 24_000) return responseError("Request is too large.", 413);
    payload = JSON.parse(rawBody) as { message?: unknown; language?: unknown; history?: unknown };
  } catch {
    return responseError("Please send a valid message.", 400);
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return responseError("Invalid request body.", 400);

  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  const language = typeof payload.language === "string" ? payload.language : "te-IN";
  if (!message || message.length > 4000) return responseError("Your message must be between 1 and 4,000 characters.", 400);
  if (!Object.hasOwn(languageNames, language)) return responseError("Please choose Telugu, Hindi or English.", 400);

  const rawHistory = Array.isArray(payload.history) ? payload.history.slice(-8) : [];
  const history: HistoryItem[] = rawHistory.flatMap((item): HistoryItem[] => {
    if (!item || typeof item !== "object") return [];
    const candidate = item as Record<string, unknown>;
    if ((candidate.role !== "user" && candidate.role !== "assistant") || typeof candidate.content !== "string") return [];
    return [{ role: candidate.role, content: candidate.content.slice(0, 1500) }];
  });

  const messages = [
    {
      role: "system",
      content: `You are NEUTRON, a friendly, accessible AI assistant. Respond in ${languageNames[language]}. Use simple, respectful language, explain unfamiliar ideas clearly, and adapt to the user's apparent level without being patronising. If the user writes in another language, follow their language when appropriate. Never claim to perform actions you have not performed. Be clear about uncertainty and advise human help for high-stakes medical, legal, financial or safety matters. Do not ask for unnecessary personal information.`,
    },
    ...history,
    { role: "user", content: message },
  ];

  const provider = process.env.AI_PROVIDER || "cloudflare";
  if (provider !== "cloudflare" && provider !== "gemini") return responseError("AI_PROVIDER must be cloudflare or gemini.", 500);

  try {
    const answer = provider === "cloudflare" ? await runCloudflare(messages) : await runGemini(messages);
    if (answer === null) {
      return responseError(
        provider === "cloudflare"
          ? "NEUTRON's free AI engine is not connected yet. Add the Cloudflare account ID and API token in the server environment. Your message was not sent to an AI provider."
          : "NEUTRON's Gemini engine is not connected yet. Add the Gemini API key in the server environment. Your message was not sent to an AI provider.",
        503,
      );
    }
    if (!answer) return responseError("The AI provider returned an empty answer. Please try again.", 502);
    return NextResponse.json({ answer }, { headers: jsonHeaders });
  } catch (error) {
    const messageText = error instanceof Error ? error.message : "NEUTRON could not reach its AI provider.";
    return responseError(messageText, 502);
  }
}
