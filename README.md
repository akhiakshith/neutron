# NEUTRON

[Open the live website](https://neutron-git-main-akhiakshiths-projects.vercel.app) · [Visit my portfolio](https://akshith-portfolio-tau.vercel.app) · [Source code](https://github.com/akhiakshith/neutron)

NEUTRON is a responsive, voice-first AI product concept built with Next.js and TypeScript. The repository contains the product website and an assistant API route with configurable Cloudflare Workers AI or Gemini providers. The assistant requires the selected provider's credentials in the server environment before it can generate responses.

## Technology
- Next.js App Router and React
- TypeScript and Tailwind CSS
- Node.js route handlers
- Cloudflare Workers AI or Google Gemini (configured explicitly)
- ESLint, TypeScript checks and GitHub Actions

## Run locally
Requirements: Node.js and npm.

    git clone https://github.com/akhiakshith/neutron.git
    cd neutron
    npm install
    cp .env.example .env.local
    npm run dev

Open http://localhost:3000.

## Configure the assistant
The application defaults to Cloudflare Workers AI and does not automatically fall back to a paid provider. Add the required values to .env.local:

    AI_PROVIDER=cloudflare
    CLOUDFLARE_ACCOUNT_ID=
    CLOUDFLARE_API_TOKEN=
    CLOUDFLARE_AI_MODEL=@cf/meta/llama-3.3-70b-instruct-fp8-fast

Alternatively, explicitly select Gemini and provide its API key:

    AI_PROVIDER=gemini
    GEMINI_API_KEY=
    GEMINI_MODEL=gemini-3.1-flash-lite

Never commit real API keys. Review each provider's current pricing, quotas and data-use terms before enabling it.

## Useful commands
- npm run dev — development server
- npm run build — production build
- npm run start — production server
- npm run lint — ESLint
- npm run typecheck — TypeScript validation

## Project structure
- src/app/api/assistant/route.ts — validates requests and calls the selected AI provider.
- src/app/page.tsx — home page.
- src/app/assistant, features, products, use-cases, pricing and contact — product pages.
- src/components — assistant experience, shared page layout and navigation.
- docs/AI-PROVIDER-SETUP.md — provider setup notes.
- .env.example — safe environment-variable template.

## Current scope
NEUTRON is still an evolving product concept. Website content and front-end contact/demo experiences should not be mistaken for connected production integrations unless the corresponding provider and service credentials have been configured.
