import { InnerPage, InfoGrid } from "@/components/inner-page";

export default function UseCasesPage() {
  return <InnerPage eyebrow="WHERE IT FITS" title="Useful wherever" accent="work happens." intro="Thoughtful automation can create breathing room across teams, functions and everyday operations.">
    <InfoGrid items={[
      { title: "Operations", body: "Coordinate recurring processes, internal requests, reporting and team handoffs." },
      { title: "Marketing", body: "Bring structure to research, content planning, campaign coordination and reporting." },
      { title: "Customer experience", body: "Support consistent service workflows and help teams respond with better context." },
      { title: "Product & engineering", body: "Reduce operational friction around documentation, triage and delivery routines." },
    ]} />
  </InnerPage>;
}
