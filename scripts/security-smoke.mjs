const base = process.env.NEUTRON_TEST_URL || "http://127.0.0.1:3000";
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let ready = false;
for (let attempt = 0; attempt < 40; attempt += 1) {
  try {
    const response = await fetch(base, { signal: AbortSignal.timeout(1500) });
    if (response.ok) {
      ready = true;
      break;
    }
  } catch {
    await wait(750);
  }
}
if (!ready) throw new Error("Production server did not become ready within 30 seconds.");

const homepage = await fetch(base);
if (!homepage.ok) throw new Error(`Homepage returned ${homepage.status}`);
const csp = homepage.headers.get("content-security-policy") || "";
const nonceMatch = csp.match(/'nonce-([^']+)'/);
if (!nonceMatch) throw new Error("Homepage is missing a nonce-based Content-Security-Policy.");
const html = await homepage.text();
if (!html.includes(`nonce="${nonceMatch[1]}"`)) {
  throw new Error("The CSP nonce was not applied to the rendered Next.js scripts.");
}
for (const [header, expected] of [
  ["x-content-type-options", "nosniff"],
  ["x-frame-options", "DENY"],
  ["referrer-policy", "strict-origin-when-cross-origin"],
]) {
  const actual = homepage.headers.get(header);
  if (actual !== expected) throw new Error(`Unexpected ${header}: ${actual}`);
}

const second = await fetch(base);
const secondNonce = (second.headers.get("content-security-policy") || "").match(/'nonce-([^']+)'/)?.[1];
if (!secondNonce || secondNonce === nonceMatch[1]) {
  throw new Error("CSP nonce was missing or reused across document requests.");
}

for (const path of ["/assistant", "/privacy"]) {
  const response = await fetch(`${base}${path}`);
  if (!response.ok) throw new Error(`${path} returned ${response.status}`);
  if (!(response.headers.get("content-security-policy") || "").includes("'nonce-")) {
    throw new Error(`${path} is missing its nonce-based CSP.`);
  }
}

const manifest = await fetch(`${base}/manifest.webmanifest`);
if (!manifest.ok) throw new Error(`PWA manifest returned ${manifest.status}`);

const post = async (headers, body = "{}") => fetch(`${base}/api/assistant`, {
  method: "POST",
  headers: { host: "127.0.0.1:3000", origin: base, ...headers },
  body,
});

const forbidden = await fetch(`${base}/api/assistant`, {
  method: "POST",
  headers: { "content-type": "application/json", origin: "https://attacker.example" },
  body: "{}",
});
if (forbidden.status !== 403) throw new Error(`Cross-origin request returned ${forbidden.status}, expected 403`);

const unsupported = await post({ "content-type": "text/plain" });
if (unsupported.status !== 415) throw new Error(`Unsupported content type returned ${unsupported.status}`);

const invalidJsonMime = await post({ "content-type": "application/jsonp" });
if (invalidJsonMime.status !== 415) throw new Error(`Invalid JSON MIME type returned ${invalidJsonMime.status}`);

const malformed = await post({ "content-type": "application/json" }, "{");
if (malformed.status !== 400) throw new Error(`Malformed JSON returned ${malformed.status}`);

const oversized = await post({ "content-type": "application/json" }, JSON.stringify({ message: "x".repeat(25_000) }));
if (oversized.status !== 413) throw new Error(`Oversized request returned ${oversized.status}`);

let rateLimited = false;
for (let index = 0; index < 22; index += 1) {
  const response = await post({ "content-type": "text/plain" });
  if (response.status === 429) {
    rateLimited = true;
    break;
  }
  if (response.status !== 415) throw new Error(`Unexpected rate-limit probe status: ${response.status}`);
}
if (!rateLimited) throw new Error("The assistant API did not enforce its per-instance rate limit.");

console.log("NEUTRON security smoke tests passed: nonce CSP, fresh nonces, headers, privacy/assistant routes, PWA manifest, origin checks, request validation, size limits and rate limiting.");
