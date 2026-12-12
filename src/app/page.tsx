import type { ReactNode } from "react";
import { Navbar } from "@/components/navbar";

const agents = [
  { name: "Syntra", type: "Operations intelligence", description: "Turn recurring processes into reliable, always-on workflows.", number: "01", mark: "✳" },
  { name: "Klyro", type: "Knowledge orchestration", description: "Find the signal in your information and move from insight to action.", number: "02", mark: "◇" },
  { name: "Orvix", type: "Intelligent analysis", description: "Connect your data, surface patterns and make better decisions faster.", number: "03", mark: "◉" },
  { name: "Strivon", type: "Workflow execution", description: "Coordinate tasks across your tools without the busywork.", number: "04", mark: "»" },
  { name: "Lumara", type: "Creative acceleration", description: "Give ideas momentum with a smarter creative operating layer.", number: "05", mark: "◩" },
];

const capabilities = [
  { number: "01", title: "Connect your tools", body: "Bring the apps and systems you already use into one connected workflow." },
  { number: "02", title: "Automate the repetitive", body: "Let intelligent agents take care of the work that slows your team down." },
  { number: "03", title: "Stay in control", body: "Keep visibility over every step, with people in the loop when it matters." },
];

const useCases = [
  { title: "Operations", body: "Keep everyday processes moving, from handoffs to reporting.", icon: "↗" },
  { title: "Marketing", body: "Coordinate research, content workflows and campaign operations.", icon: "✳" },
  { title: "Customer experience", body: "Help teams respond faster and deliver more consistent support.", icon: "◎" },
  { title: "Product & engineering", body: "Reduce busywork around documentation, triage and delivery.", icon: "⌘" },
];

function SectionEyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow"><span />{children}</p>;
}

export default function Home() {
  return (
    <main>
      <div className="hero-shell">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />
        <Navbar />

        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <SectionEyebrow>THE NEXT LAYER OF WORK</SectionEyebrow>
            <h1 id="hero-title">AI agents that automate<br className="desktop-break" /> your <span>workflows.</span></h1>
            <p className="hero-description">
              Automate repetitive operations, connect your tools, and keep everything moving faster — without the manual work.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#contact">Request a demo <span>↗</span></a>
              <a className="button button-quiet" href="#product">Explore the platform <span>↓</span></a>
            </div>
          </div>

          <div className="hero-visual" aria-label="Abstract blue light landscape representing connected AI workflows">
            <div className="visual-grid" />
            <div className="light-ribbon ribbon-back" />
            <div className="light-ribbon ribbon-mid" />
            <div className="light-ribbon ribbon-front" />
            <div className="horizon-glow" />
            <div className="visual-caption"><span className="live-dot" /> SYSTEMS IN SYNC <span>01 — 05</span></div>
            <div className="visual-center">
              <span className="visual-kicker">INTELLIGENCE, IN MOTION</span>
              <span className="visual-symbol">N<span>.</span></span>
            </div>
          </div>

          <div className="hero-footnote">
            <span>BUILT FOR THE WAY WORK MOVES</span>
            <span>SCROLL TO EXPLORE ↓</span>
          </div>
        </section>
      </div>

      <section className="trust-strip" aria-label="Platform principles">
        <span>LESS MANUAL WORK</span><i /> <span>MORE MOMENTUM</span><i /> <span>ONE CONNECTED WORKFLOW</span><i /> <span>HUMAN-LED INTELLIGENCE</span>
      </section>

      <section className="section product-section" id="product">
        <div className="section-heading">
          <div><SectionEyebrow>THE NEUTRON ECOSYSTEM</SectionEyebrow><h2>One platform.<br /><span>Many ways forward.</span></h2></div>
          <p className="section-intro">A growing suite of intelligent products designed to make complex work feel effortless.</p>
        </div>
        <div className="agent-grid">
          {agents.map((agent) => (
            <article className="agent-card" key={agent.name}>
              <div className="agent-card-top"><span>{agent.number} / 05</span><span className="agent-mark">{agent.mark}</span></div>
              <div className="agent-card-bottom">
                <p className="agent-type">{agent.type}</p><h3>{agent.name}</h3><p>{agent.description}</p>
                <a href="#contact" aria-label={`Learn about ${agent.name}`}>Explore product <span>↗</span></a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="feature-section" id="features">
        <div className="feature-orbit" aria-hidden="true"><div /><div /><div /><span>N.</span></div>
        <div className="feature-content">
          <SectionEyebrow>HOW IT WORKS</SectionEyebrow>
          <h2>Work should flow.<br /><span>Not get in the way.</span></h2>
          <p className="feature-lead">NEUTRON gives your team a calmer, more connected way to get things done.</p>
          <div className="capability-list">
            {capabilities.map((item) => (
              <div className="capability" key={item.number}>
                <span>{item.number}</span><div><h3>{item.title}</h3><p>{item.body}</p></div><b>↗</b>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section usecase-section" id="use-cases">
        <div className="section-heading">
          <div><SectionEyebrow>BUILT TO ADAPT</SectionEyebrow><h2>Useful wherever<br /><span>work happens.</span></h2></div>
          <p className="section-intro">From the first customer interaction to the final handoff, put intelligent automation where it creates real value.</p>
        </div>
        <div className="usecase-grid">
          {useCases.map((item, index) => (
            <article className="usecase-card" key={item.title}>
              <div className="usecase-card-top"><span>0{index + 1}</span><span>{item.icon}</span></div>
              <h3>{item.title}</h3><p>{item.body}</p><a href="#contact">Discover use case <span>↗</span></a>
            </article>
          ))}
        </div>
      </section>

      <section className="pricing-section" id="pricing">
        <SectionEyebrow>SIMPLE BY DESIGN</SectionEyebrow>
        <h2>Room to move.<br /><span>Pricing that scales.</span></h2>
        <p>Every team works differently. Tell us what you want to automate and we’ll shape the right starting point together.</p>
        <a className="button button-primary" href="#contact">Talk to our team <span>↗</span></a>
      </section>

      <section className="contact-section" id="contact">
        <div><SectionEyebrow>LET’S MOVE WORK FORWARD</SectionEyebrow><h2>Make room for<br /><span>what matters.</span></h2></div>
        <div className="contact-side"><p>Tell us where the busywork lives. We’ll show you what a more intelligent workflow could look like.</p><a className="button button-primary" href="mailto:hello@neutron.ai?subject=NEUTRON%20demo%20request">Get in touch <span>↗</span></a></div>
      </section>

      <footer className="site-footer">
        <a className="wordmark" href="#"><span className="brand-orb" aria-hidden="true" />NEUTRON</a>
        <span>INTELLIGENCE, IN MOTION.</span>
        <span>© {new Date().getFullYear()} NEUTRON. ALL RIGHTS RESERVED.</span>
      </footer>
    </main>
  );
}
