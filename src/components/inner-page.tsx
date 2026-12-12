import type { ReactNode } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";

export function InnerPage({ eyebrow, title, accent, intro, children }: {
  eyebrow: string; title: string; accent: string; intro: string; children: ReactNode;
}) {
  return (
    <main className="inner-page">
      <div className="inner-hero">
        <Navbar />
        <div className="inner-hero-copy">
          <p className="eyebrow"><span />{eyebrow}</p>
          <h1>{title}<br /><span>{accent}</span></h1>
          <p>{intro}</p>
        </div>
      </div>
      <div className="inner-content">{children}</div>
      <footer className="site-footer">
        <Link className="wordmark" href="/"><span className="brand-orb" />NEUTRON</Link>
        <span>INTELLIGENCE, IN MOTION.</span>
        <span>© {new Date().getFullYear()} NEUTRON</span>
      </footer>
    </main>
  );
}

export function InfoGrid({ items }: { items: { title: string; body: string }[] }) {
  return <div className="inner-grid">{items.map((item, i) => (
    <article className="inner-card" key={item.title}>
      <span className="inner-card-number">0{i + 1}</span>
      <h2>{item.title}</h2><p>{item.body}</p>
    </article>
  ))}</div>;
}
