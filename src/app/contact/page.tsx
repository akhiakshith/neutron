import { InnerPage } from "@/components/inner-page";

export default function ContactPage() {
  return <InnerPage eyebrow="GET IN TOUCH" title="Let's make room" accent="for what matters." intro="Tell us a little about the work you'd like to simplify. We'll take it from there.">
    <section className="contact-panel">
      <div><p className="eyebrow"><span />START A CONVERSATION</p><h2>Have a workflow<br />in mind?</h2><p>Reach out to discuss your team&apos;s needs, explore a use case or request a product walkthrough.</p></div>
      <a className="button button-primary" href="mailto:hello@neutron.ai?subject=NEUTRON%20enquiry">Email NEUTRON ↗</a>
    </section>
  </InnerPage>;
}
