import Link from "next/link";
import type { Metadata } from "next";
import PrintResume from "./PrintResume";
export const metadata: Metadata = { title: "Résumé", description: "Muhammad Waleed’s AI engineering focus and selected project experience." };
export default function Resume() {
  return <main className="resume-sheet"><p className="folio-label">Résumé</p><h1>Muhammad <em>Waleed.</em></h1><h2>AI engineer</h2><p>Machine learning, large language models, enterprise RAG, MCP and agentic AI. My work connects model behavior with evidence people can inspect.</p><h2>Selected projects</h2><h3>FleetMind</h3><p>Industrial predictive maintenance with gradient-boosted trees and feature-level explanations.</p><Link href="/work/fleetmind">Read the FleetMind case study</Link><h3>BankIntel AI</h3><p>Document intelligence with page-grounded answers, retrieval and human-reviewed agent workflows.</p><Link href="/work/bankintel-ai">Read the BankIntel AI case study</Link><h2>Professional profile</h2><a href="https://www.linkedin.com/in/waleed-rao-ab4154373/">linkedin.com/WaleedRao</a><br></br><a href="https://github.com/WaleedMatrix">github.com/WaleedMatrix</a><p><PrintResume /></p></main>;
}
