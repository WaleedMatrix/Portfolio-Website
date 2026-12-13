import Link from "next/link";
import Image from "next/image";
import HeroArt from "../graphics/HeroArt";

const work = [
  { slug: "fleetmind", title: "FleetMind", field: "Explainable machine learning", copy: "From machine telemetry to a failure prediction you can inspect.", image: "/cases/fleetmind.webp" },
  { slug: "bankintel-ai", title: "BankIntel AI", field: "Enterprise document intelligence", copy: "Follow a generated answer back to the evidence on the page.", image: "/cases/bankintel-ai.webp" },
];

export default function Home() {
  return <main className="portfolio-home">
    <section className="opening" aria-labelledby="opening-title">
      <HeroArt />
      <div className="opening-text">
        <p className="folio-label"><i aria-hidden="true" /> AI engineering portfolio</p>
        <h1 id="opening-title">Intelligence<br/><em>in Motion.</em></h1>
        <p className="intro-line">I’m Muhammad Waleed. I build AI systems that turn signals and documents into explainable decisions.</p>
        <Link className="folio-button" href="#work">Explore selected work <span aria-hidden="true">↓</span></Link>
      </div>
      <div className="opening-base"><span>Machine learning / Agentic AI</span><span>Interactive filament study</span></div>
    </section>
    <section id="work" className="work-section">
      <div className="work-intro"><p className="folio-label"><i aria-hidden="true"/> Case studies</p><h2>Selected <em>work.</em></h2></div>
      <div className="work-sequence">{work.map((project) => <article className="work-record" key={project.slug}>
        <Link className="work-plate" href={`/work/${project.slug}`} aria-label={`Open ${project.title} case study`}><Image src={project.image} width={960} height={600} alt="" sizes="(max-width: 760px) 90vw, 50vw" /></Link>
        <div className="work-caption"><p className="folio-label">{project.field}</p><h3>{project.title}</h3><p>{project.copy}</p><Link className="text-link" href={`/work/${project.slug}`}>Read case study <span aria-hidden="true">↗</span></Link></div>
      </article>)}</div>
    </section>
    <section className="lab-invitation"><div><p className="folio-label">Interactive experiments</p><h2>Inside the <em>lab.</em></h2></div><div><p>Change the inputs. Inspect the result. Explore how a model or retrieval system responds.</p><Link className="text-link" href="/lab">Enter the lab ↗</Link></div></section>
    <section id="about" className="about-section"><p className="folio-label">About the engineer</p><div><h2>Muhammad <em>Waleed.</em></h2><p>I’m an AI engineer working across machine learning, large language models and enterprise retrieval. My interests span the full system, from the data a model sees to the evidence a person can inspect.</p><p>FleetMind explores model explanations for industrial telemetry. BankIntel AI brings retrieval, grounded generation and human review together in a document workflow.</p><Link className="text-link" href="/resume">View résumé ↗</Link></div></section>
    <section id="contact" className="contact-section"><p className="folio-label">Contact</p><h2>Start a <em>conversation.</em></h2><p>For project questions, open a public discussion through the portfolio issue tracker.</p><a className="folio-button" href="https://github.com/WaleedMatrix/Portfolio-Website/issues/new">Contact on GitHub ↗</a><a className="profile-link" href="https://github.com/WaleedMatrix">GitHub profile</a></section>
  </main>;
}
