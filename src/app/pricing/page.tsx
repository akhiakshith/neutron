import { InnerPage } from "@/components/inner-page";

export default function PricingPage() {
  return <InnerPage eyebrow="PRICING" title="A better way to work." accent="A thoughtful place to start." intro="The right setup depends on your workflows, team and goals. Let's start with the work you want to make simpler.">
    <section className="pricing-panel">
      <p className="eyebrow"><span />LET’S FIND YOUR FIT</p>
      <h2>Tell us what you want<br />to move forward.</h2>
      <p>Talk with our team about your use case and we&apos;ll help shape a practical starting point. Pricing details can be confirmed as the product offering is finalised.</p>
      <a className="button button-primary" href="/contact">Talk to our team ↗</a>
    </section>
  </InnerPage>;
}
