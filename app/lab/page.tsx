import type { Metadata } from "next";
import Link from "next/link";
import { studies } from "../../graphics/studies";
import { SignalExperiment, RetrievalExperiment } from "./Experiments";
import css from "./studio.module.css";

export const metadata: Metadata = {
  title: "AI lab",
  description: "Explore machine learning and evidence retrieval through two interactive, reproducible experiments by Muhammad Waleed.",
};

export default function LabPage() {
  return <main id="main-content" className={css.studio}>
    <header className={css.head}><p className={css.kicker}>Interactive experiments</p><h1>AI lab<span>.</span></h1>
      <p>Explore how a model classifies a signal and how a retriever finds its evidence. Both experiments run in your browser.</p>
    </header>
    <SignalExperiment/><RetrievalExperiment/>
    <section className={css.graphics} aria-labelledby="graphics-heading"><p className={css.kicker}>Real-time computation</p><h2 id="graphics-heading">Graphics studies</h2>
      <div>{studies.map((item) => <Link key={item.id} href={`/experiments/${item.slug}`}>{item.title}<span aria-hidden="true">↗</span></Link>)}</div>
    </section>
  </main>;
}
