"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { qualities, studies, type Quality, type Study } from "./studies";

const Viewport = dynamic(() => import("./Viewport"), { ssr: false });

class RenderBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Lab({ study }: { study: Study }) {
  return <Experiment key={study.id} study={study} />;
}

function Experiment({ study }: { study: Study }) {
  const [qualityOverride, setQuality] = useState<Quality>();
  const [density, setDensity] = useState(0);
  const [dispersed, setDispersed] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [environment, setEnvironment] = useState({ supported: false, reduced: true, visible: true, small: false });

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 700px)").matches;
    const probe = document.createElement("canvas");
    let supported = false;
    try {
      const context = probe.getContext("webgl2");
      supported = Boolean(context);
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      supported = false;
    }
    const sync = () => setEnvironment({ supported, reduced: preference.matches, visible: !document.hidden, small });
    sync();
    preference.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      preference.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const active = environment.supported && !failed;
  const running = active && playing && !environment.reduced && environment.visible;
  const quality = qualityOverride ?? (environment.small ? "low" : "balanced");
  const count = density || qualities[quality].particles;
  const mode = !active ? "Still preview" : !ready ? "Loading WebGL" : environment.reduced ? "Reduced motion" : running ? "Live WebGL" : "Paused";

  return (
    <main className="lab">
      <header className="masthead">
        <div className="identity"><span className="mark" aria-hidden="true" />Intelligence in Motion</div>
        <span className="masthead-note">Graphics research lab</span>
      </header>
      <nav className="studies" aria-label="Graphics experiments">
        {studies.map((item) => (
          <Link key={item.id} href={`/experiments/${item.slug}`} aria-current={item.id === study.id ? "page" : undefined}>
            <span>{item.id}</span>{item.title}
          </Link>
        ))}
      </nav>
      <section className={`stage stage-${study.id.toLowerCase()}`} aria-labelledby="subject-title">
        <div className="poster" aria-hidden="true" hidden={active && ready} style={{
          "--poster": `url(/stills/${study.slug}.webp)`,
          "--poster-mobile": `url(/stills/${study.slug}-mobile.webp)`,
        } as CSSProperties} />
        {active && (
          <RenderBoundary onFailure={() => setFailed(true)}>
            <Viewport study={study.id} quality={quality} count={count} dispersed={dispersed} running={running}
              onReady={() => setReady(true)} onFailure={() => setFailed(true)} />
          </RenderBoundary>
        )}
        <div className="stage-type">
          <span className="eyebrow">Experiment {study.id}</span>
          <h1 id="subject-title">{study.title}</h1>
        </div>
        <div className="stage-foot">
          <span className="specimen">{study.subject}</span>
          <span className="mode" data-mode={mode} role="status"><i aria-hidden="true" />{mode}</span>
        </div>
      </section>
      <section className="console" aria-label="Experiment settings and notes">
        <div className="notes">
          <p>{study.description}</p>
          <span className="eyebrow">{study.method}</span>
        </div>
        <div className="controls">
          <label>Quality<select value={quality} disabled={!active} onChange={(event) => setQuality(event.target.value as Quality)}>
            {Object.entries(qualities).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
          </select></label>
          {study.id === "A" && <>
            <label>Particles<select value={density} disabled={!active} onChange={(event) => setDensity(Number(event.target.value))}>
              <option value={0}>{count.toLocaleString("en-US")} (auto)</option>
              {[3000, 6000, 16000, 32000, 48000].map((value) => <option key={value} value={value}>{value.toLocaleString("en-US")}</option>)}
            </select></label>
            <button disabled={!active} onClick={() => setDispersed(!dispersed)}>{dispersed ? "Reassemble" : "Disperse"}</button>
          </>}
          <button disabled={!active || environment.reduced} onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Resume"}</button>
        </div>
      </section>
    </main>
  );
}
