import Link from "next/link";
import { Navbar } from "@/components/navbar";

const products = [
  { id: "01", name: "Syntra", category: "OPERATIONS INTELLIGENCE", summary: "Keep recurring work moving without chasing every handoff.", detail: "A command layer for the everyday processes that keep teams aligned — from requests and approvals to repeatable operations.", symbol: "S", className: "syntra" },
  { id: "02", name: "Klyro", category: "KNOWLEDGE ORCHESTRATION", summary: "Turn scattered information into clear next steps.", detail: "Bring knowledge into focus with a calmer way to discover, organise and act on the information your team already has.", symbol: "K", className: "klyro" },
  { id: "03", name: "Orvix", category: "INTELLIGENT ANALYSIS", summary: "See patterns. Understand the signal. Move with clarity.", detail: "A decision-support concept for connecting information and making complex data easier to interpret.", symbol: "O", className: "orvix" },
  { id: "04", name: "Strivon", category: "WORKFLOW EXECUTION", summary: "Move tasks across tools with less friction.", detail: "Coordinate the steps between people and systems so work progresses with fewer manual follow-ups.", symbol: "↗", className: "strivon" },
  { id: "05", name: "Lumara", category: "CREATIVE ACCELERATION", summary: "Give good ideas the space to become real.", detail: "A creative operating layer for bringing research, ideas and execution into one more fluid process.", symbol: "L", className: "lumara" },
];

export default function ProductsPage() {
  return (
    <main className="products-experience">
      <div className="products-hero">
        <div className="products-hero-glow" />
        <Navbar />
        <div className="products-hero-copy">
          <p className="eyebrow"><span /> THE NEUTRON ECOSYSTEM</p>
          <h1>Meet your new<br /><em>way of working.</em></h1>
          <p>Five focused intelligence layers. One connected direction.<br className="desktop-break" /> Designed to make complex work feel effortless.</p>
          <a className="button button-primary" href="#product-lineup">Explore the ecosystem <span>↓</span></a>
        </div>
        <div className="products-hero-art" aria-hidden="true">
          <div className="products-art-grid" />
          <div className="products-art-halo halo-a" />
          <div className="products-art-halo halo-b" />
          <div className="products-art-core">N<span>.</span></div>
          <div className="products-art-line line-a" />
          <div className="products-art-line line-b" />
          <div className="products-art-line line-c" />
          <span className="art-label art-label-left">INTELLIGENCE</span>
          <span className="art-label art-label-right">IN MOTION / 01—05</span>
        </div>
        <div className="products-hero-index"><span>01 / ECOSYSTEM</span><span>SCROLL TO DISCOVER ↓</span></div>
      </div>

      <section className="product-intro" id="product-lineup">
        <div><p className="eyebrow"><span /> A SYSTEM OF SPECIALISTS</p><h2>Different strengths.<br /><em>One shared momentum.</em></h2></div>
        <p>Each NEUTRON product is imagined around a distinct part of modern work. Explore the family and the role each one is designed to play.</p>
      </section>

      <section className="product-showcase">
        {products.map((product) => (
          <article className={`product-feature ${product.className}`} key={product.id}>
            <div className="product-feature-visual">
              <div className="product-visual-grid" />
              <div className="product-visual-orbit orbit-one" />
              <div className="product-visual-orbit orbit-two" />
              <div className="product-visual-orbit orbit-three" />
              <div className="product-visual-core">{product.symbol}</div>
              <span className="product-visual-number">{product.id} / NEUTRON SYSTEM</span>
              <span className="product-visual-status"><i /> CONCEPT / IN DEVELOPMENT</span>
            </div>
            <div className="product-feature-copy">
              <p className="eyebrow"><span /> {product.category}</p>
              <h3>{product.name}<sup>{product.id}</sup></h3>
              <h4>{product.summary}</h4>
              <p>{product.detail}</p>
              <a href="/contact" className="product-text-link">Discuss this product <span>↗</span></a>
            </div>
          </article>
        ))}
      </section>

      <section className="products-endcap">
        <p className="eyebrow"><span /> BUILT AROUND YOUR WORK</p>
        <h2>Ready to move<br /><em>something forward?</em></h2>
        <a className="button button-primary" href="/contact">Start a conversation <span>↗</span></a>
      </section>
      <footer className="site-footer"><Link className="wordmark" href="/"><span className="brand-orb" />NEUTRON</Link><span>INTELLIGENCE, IN MOTION.</span><span>© {new Date().getFullYear()} NEUTRON</span></footer>
    </main>
  );
}
