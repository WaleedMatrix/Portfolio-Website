import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "./study.module.css";

const studies = {
  fleetmind: {
    title: "FleetMind",
    field: "Industrial machine learning",
    summary: "Tracing a maintenance alert back to the sensor readings that shaped it.",
    image: "/cases/fleetmind.webp",
    imageHeight: 950,
    alt: "FleetMind's investigation drawer showing a saved failure score and the contributions from torque, tool wear and rotational speed.",
    caption: "A simulated mill assessment with its original score and feature contributions.",
    question: "What made this reading worth investigating?",
    context: "When equipment failures are rare, a model can look accurate while overlooking the readings that matter. FleetMind scores individual machine observations and gives the reviewer a way to inspect what drove each alert.",
    approach: "A frozen XGBoost classifier scores each observation. The telemetry worker writes an assessment before acknowledging its event, so a retried event can be recognized by its source ID. The investigation view pairs the saved reading with the matching model version and TreeSHAP explanation.",
    focus: "Reading the threshold",
    value: "59 / 68",
    valueLabel: "Failure observations flagged in the held-out AI4I test set",
    outcome: "At a score threshold of 0.50, the model raised 101 alerts across 2,000 synthetic observations. That included 59 correctly flagged failures and 42 false positives. Nine failures fell below the threshold. Those counts expose the review workload behind the recall figure.",
    limit: "The model produces an uncalibrated classification score. SHAP describes how features move its output. Equipment diagnosis and remaining-life estimates require separate evidence.",
    source: "https://github.com/WaleedMatrix/FleetMind",
    report: "https://github.com/WaleedMatrix/FleetMind/blob/61a5050969fb85a735be78b90f986d90a51b40ff/reports/final_test_metrics.json",
    reportLabel: "Read the holdout report",
    next: "bankintel-ai",
    nextName: "BankIntel AI",
  },
  "bankintel-ai": {
    title: "BankIntel AI",
    field: "Enterprise document intelligence",
    summary: "Following a generated banking answer back to its document, version and physical page.",
    image: "/cases/bankintel-ai.webp",
    imageHeight: 1000,
    alt: "BankIntel AI showing a synthetic reserve-floor answer alongside the exact version and page containing the supporting statement.",
    caption: "The citation drawer opens the version and physical page behind a synthetic policy answer.",
    question: "Which page supports this answer?",
    context: "A financial analyst needs to check the source behind a number. BankIntel AI carries document identity, version and physical page through extraction, retrieval and generation, so an analyst can inspect the evidence beside a claim.",
    approach: "The local demonstration scopes lexical retrieval to eligible evidence. Qwen generates an answer from the selected spans, and a verifier checks its support. A bounded LangGraph workflow can call read-only MCP tools for document research, financial calculation and policy comparison.",
    focus: "Reviewing the agent’s draft",
    value: "9",
    valueLabel: "MCP calls in the recorded integrated workflow before human review",
    outcome: "The local integration report follows one workflow to its review checkpoint. An authorized reviewer approved the resulting draft and rejected a separate draft. The review is tied to the exact document the workflow produced.",
    limit: "The demonstrated banking records are synthetic. Checkpoints in the private local service live in process memory and expire on restart. The public recorded experience replays captured evidence in the browser.",
    source: "https://github.com/WaleedMatrix/BankIntel-AI",
    report: "https://github.com/WaleedMatrix/BankIntel-AI/blob/bd9ff3a85b8437aef733618f61404410be65c850/reports/full-stack-integration-validation.md",
    reportLabel: "Read the integration report",
    next: "fleetmind",
    nextName: "FleetMind",
  },
} as const;

type Slug = keyof typeof studies;
type PageProps = { params: Promise<{ slug: string }> };

function getStudy(slug: string) {
  if (!Object.hasOwn(studies, slug)) notFound();
  return studies[slug as Slug];
}

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(studies).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const study = getStudy((await params).slug);
  return {
    title: study.title,
    description: study.summary,
    openGraph: { title: study.title, description: study.summary, type: "article" },
  };
}

export default async function ProjectStudy({ params }: PageProps) {
  const study = getStudy((await params).slug);
  return (
    <main id="main-content" className={styles.study}>
      <div className={styles.shell}>
        <Link href="/#work" className={styles.back}>← Selected work</Link>
        <header className={styles.hero}>
          <p className={styles.field}>{study.field}</p>
          <h1>{study.title}</h1>
          <p className={styles.summary}>{study.summary}</p>
        </header>
        <figure className={styles.figure}>
          <div className={styles.plate}>
            <Image src={study.image} width={1440} height={study.imageHeight} alt={study.alt}
              sizes="(max-width: 800px) 94vw, 1100px" preload />
          </div>
          <figcaption><span>{study.caption}</span><a href={study.image}>View full image</a></figcaption>
        </figure>
        <article className={styles.article}>
          <section className={styles.section}>
            <h2>{study.question}</h2>
            <div><p>{study.context}</p><p>{study.approach}</p></div>
          </section>
          <section className={styles.section}>
            <div><p className={styles.field}>Evaluation</p><p className={styles.value}>{study.value}</p><p className={styles.caption}>{study.valueLabel}</p></div>
            <div><h2>{study.focus}</h2><p>{study.outcome}</p><p>{study.limit}</p>
              <a href={study.report}>{study.reportLabel}</a>
            </div>
          </section>
        </article>
        <div className={styles.end}>
          <a href={study.source}>Project on GitHub ↗</a>
          <Link href={`/work/${study.next}`}>Next study · {study.nextName} →</Link>
        </div>
      </div>
    </main>
  );
}
