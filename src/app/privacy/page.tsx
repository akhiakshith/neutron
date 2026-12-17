import Link from "next/link";

export const metadata = {
  title: "Privacy & data — NEUTRON",
  description: "How NEUTRON handles voice input, messages and AI-provider requests.",
};

const sections = [
  {
    title: "Voice input",
    body: "When you tap the microphone, your browser's speech-recognition feature converts speech into text. Depending on your browser, operating system and settings, audio processing may involve that browser or platform provider. NEUTRON's application API receives the resulting text, not a raw audio recording.",
  },
  {
    title: "Messages and AI providers",
    body: "When you submit a message, NEUTRON sends that text, your selected language and up to the last eight messages in the current conversation to the AI provider configured by the service operator. The current default is Cloudflare Workers AI. Gemini is an optional alternative. The provider processes the request to generate a response and its own terms, retention practices and regional availability apply.",
  },
  {
    title: "What NEUTRON stores",
    body: "The current assistant does not save conversation history to a NEUTRON account or database. Conversation messages are held in the active page session and are cleared when you reload or leave the page. The hosting provider may process technical request metadata for service operation, security and abuse prevention.",
  },
  {
    title: "Microphone and browser permissions",
    body: "NEUTRON only starts speech recognition after you tap the microphone control. You can deny or revoke microphone permission in your browser settings. Typed messages do not require microphone access.",
  },
  {
    title: "Avoid sensitive information",
    body: "This is an early-access service, not a certified environment for confidential, regulated or highly sensitive information. Do not submit passwords, payment-card details, government identifiers, private health records or confidential business data.",
  },
  {
    title: "Free-tier limits and availability",
    body: "The service may use provider free tiers with usage limits. Free access is not unlimited, and requests may fail when a provider quota is exhausted or a provider is unavailable. NEUTRON does not automatically switch to a paid provider.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="privacy-page">
      <header className="assistant-header">
        <Link className="assistant-brand" href="/" aria-label="NEUTRON home"><span className="brand-orb" />NEUTRON</Link>
        <Link className="assistant-back" href="/assistant">Back to assistant <span aria-hidden="true">↗</span></Link>
      </header>
      <article className="privacy-content">
        <p className="assistant-eyebrow"><i /> TRANSPARENCY BY DESIGN</p>
        <h1>Privacy & <span>data.</span></h1>
        <p className="privacy-lead">A clear explanation of what happens when you speak to or message NEUTRON.</p>
        <p className="privacy-updated">EARLY ACCESS NOTICE · 17 DECEMBER 2026</p>
        {sections.map((section, index) => (
          <section className="privacy-section" key={section.title}>
            <span>0{index + 1}</span>
            <div><h2>{section.title}</h2><p>{section.body}</p></div>
          </section>
        ))}
        <p className="privacy-contact">Questions about this notice? Contact <a href="mailto:hello@neutron.ai">hello@neutron.ai</a>.</p>
        <Link className="button button-primary" href="/assistant">Return to NEUTRON <span>↗</span></Link>
      </article>
    </main>
  );
}
