import { InnerPage, InfoGrid } from "@/components/inner-page";

const items = [
  { title: "Syntra", body: "An operations layer for recurring work, handoffs and the processes that keep teams moving." },
  { title: "Klyro", body: "A knowledge companion that helps teams connect information and turn it into useful next steps." },
  { title: "Orvix", body: "An intelligent analysis concept for surfacing patterns and making complex information easier to act on." },
  { title: "Strivon", body: "A workflow execution concept that coordinates tasks across the tools your team already uses." },
  { title: "Lumara", body: "A creative acceleration concept for moving ideas from early thinking to organised execution." },
];
export default function ProductsPage() {
  return <InnerPage eyebrow="THE PRODUCT FAMILY" title="Meet your new" accent="way of working." intro="A family of intelligent product concepts designed to reduce friction and give good work more room to happen.">
    <InfoGrid items={items} />
  </InnerPage>;
}
