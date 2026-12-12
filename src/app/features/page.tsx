import { InnerPage, InfoGrid } from "@/components/inner-page";

export default function FeaturesPage() {
  return <InnerPage eyebrow="THE PLATFORM" title="Less busywork." accent="More momentum." intro="A considered approach to connected workflows: bring your tools together, simplify repeatable work and keep people in control.">
    <InfoGrid items={[
      { title: "Connected workflows", body: "Bring the systems your team relies on into a coherent workflow experience." },
      { title: "Purposeful automation", body: "Identify repetitive steps and design a clearer path from trigger to outcome." },
      { title: "Human oversight", body: "Keep review and decision-making with people wherever context and judgement matter." },
      { title: "Clear visibility", body: "Make the movement of work easier to understand, follow and improve." },
      { title: "Flexible foundations", body: "Shape workflows around the way your organisation actually operates." },
      { title: "Designed to scale", body: "Start with a focused process and expand as your team's needs evolve." },
    ]} />
  </InnerPage>;
}
