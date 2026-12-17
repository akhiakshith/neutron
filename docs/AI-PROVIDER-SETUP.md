# NEUTRON AI provider setup

NEUTRON is configured for a free-first provider path. It does not automatically fall back to a paid provider.

## Recommended: Cloudflare Workers AI

Cloudflare currently lists a free allocation of 10,000 Neurons per day. Requests above that allocation fail on the Workers Free plan; using a paid Workers plan can incur charges above the allocation. Review the current [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) before enabling it.

1. Create or sign in to a Cloudflare account.
2. Open Workers AI in the Cloudflare dashboard and choose **Use REST API** to create a Workers AI API token.
3. Copy the account ID and token. Keep the token private.
4. In Vercel, open the NEUTRON project settings and add these Production environment variables:
   - `AI_PROVIDER=cloudflare`
   - `CLOUDFLARE_ACCOUNT_ID`
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_AI_MODEL=@cf/meta/llama-3.3-70b-instruct-fp8-fast`
5. Redeploy the Production deployment.

Use a dedicated token scoped to the NEUTRON Cloudflare account with Workers AI - Read and Workers AI - Edit permissions, as required by Cloudflare's current REST API setup guide. Cloudflare's current REST API guide documents the required token setup. Never put this token in client-side code, commit it to Git, or send it in chat.

Cloudflare states that standard Workers AI inference requests are not retained after processing and that Customer Content is not used to train AI models. Stateful features, application logging, and other integrations can change data handling; review [Cloudflare's data-usage terms](https://developers.cloudflare.com/workers-ai/platform/data-usage/).

## Optional: Gemini

To use Gemini instead, set `AI_PROVIDER=gemini`, `GEMINI_API_KEY`, and optionally `GEMINI_MODEL=gemini-3.1-flash-lite`. Google's free tier is limited and its pricing page says free-tier content may be used to improve Google products. Review the current [Gemini API pricing and data-use terms](https://ai.google.dev/gemini-api/docs/pricing) before using it.

## Important limits

- The free quota is not unlimited and may change.
- No automatic paid fallback is configured.
- The assistant does not save conversation history in the app; history is held in the current page session and sent to the selected provider only when the user submits a message.
- The API currently applies a best-effort per-serverless-instance limit of 20 requests per minute per detected client IP. Serverless instances do not share this counter, so it is not distributed abuse protection and must not be treated as a hard quota or DDoS defense.
- Before public launch, add a distributed rate limiter and bot protection at the edge, run end-to-end security tests, review model licenses and provider terms, and commission an independent security assessment for sensitive/business use.
- Read the in-product privacy notice at `/privacy` before submitting messages. Browser speech recognition may be processed by the browser or operating-system speech provider; submitted transcript text is sent to the configured AI provider.
