"use client";

import { useState } from "react";
import { neighbors, observations, passages, retrieve, states } from "./models";
import css from "./studio.module.css";

const x = (heat: number) => 20 + ((heat - 20) / 80) * 360;
const y = (vibration: number) => 210 - vibration * 19;

export function SignalExperiment() {
  const [heat, setHeat] = useState(58);
  const [vibration, setVibration] = useState(6.2);
  const nearest = neighbors(heat, vibration);
  const votes = states.map((state) => ({
    state, votes: nearest.filter((item) => item.state === state).length,
    first: nearest.findIndex((item) => item.state === state),
  })).sort((a, b) => b.votes - a.votes || a.first - b.first);
  const winner = votes[0];
  return <section className={css.study} aria-labelledby="signal-heading" id="signal">
    <div className={css.intro}><p className={css.kicker}>Machine learning</p><h2 id="signal-heading">Signal classifier</h2>
      <p>Move a synthetic sensor reading through a field of labeled observations. Its five nearest neighbors vote on the operating state.</p></div>
    <div className={css.instrument}>
      <div className={css.plot}>
        <svg viewBox="0 0 400 230" role="img" aria-label={`Sensor map. Temperature ${heat} degrees Celsius, vibration ${vibration} millimeters per second. Nearest class ${winner.state}.`}>
          <g stroke="#263a3b" strokeWidth=".7">{[0, 1, 2, 3, 4].map((i) => <g key={i}><path d={`M${20 + i * 90} 20V210`} /><path d={`M20 ${20 + i * 47.5}H380`} /></g>)}</g>
          {nearest.map(({index}) => <line key={index} x1={x(heat)} y1={y(vibration)} x2={x(observations[index].heat)} y2={y(observations[index].vibration)} stroke="#66d9cf" strokeWidth="1" opacity=".75" />)}
          {observations.map((point, i) => <g key={i} transform={`translate(${x(point.heat)} ${y(point.vibration)})`} fill="#9ea9af">
            {point.state === "Steady" ? <circle r="2.8"/> : point.state === "Thermal drift" ? <rect x="-2.6" y="-2.6" width="5.2" height="5.2"/> : <path d="m0 -3.5 3.4 6h-6.8z"/>}
          </g>)}
          <circle cx={x(heat)} cy={y(vibration)} r="8" fill="#102525" stroke="#66d9cf" strokeWidth="2"/><circle cx={x(heat)} cy={y(vibration)} r="2.5" fill="#f2f5f4"/>
        </svg>
        <div className={css.legend}>● Steady <span>■ Thermal drift</span> ▲ Mechanical drift</div>
      </div>
      <div className={css.settings}>
        <label htmlFor="sensor-heat">Temperature <output>{heat} °C</output></label>
        <input id="sensor-heat" type="range" min="20" max="100" value={heat} onChange={(e) => setHeat(e.target.valueAsNumber)} />
        <label htmlFor="sensor-vibration">Vibration <output>{vibration.toFixed(1)} mm/s</output></label>
        <input id="sensor-vibration" type="range" min="0" max="10" step="0.1" value={vibration} onChange={(e) => setVibration(e.target.valueAsNumber)} />
        <p className={css.readout} role="status"><strong>{winner.state}</strong>{winner.votes} of 5 neighbors</p>
      </div>
    </div>
  </section>;
}

export function RetrievalExperiment() {
  const [query, setQuery] = useState("Who approves access renewal?");
  const [submitted, setSubmitted] = useState(query);
  const results = retrieve(submitted);
  const best = results[0];
  return <section className={css.study} aria-labelledby="retrieval-heading" id="retrieval">
    <div className={css.intro}><p className={css.kicker}>Document intelligence</p><h2 id="retrieval-heading">Evidence retrieval</h2>
      <p>Search four fictional policy passages. TF–IDF ranks their wording against your query and returns the closest source text.</p></div>
    <form className={css.search} onSubmit={(event) => { event.preventDefault(); setSubmitted(query.trim()); }}>
      <label htmlFor="retrieval-query">Search the corpus</label>
      <div><input id="retrieval-query" value={query} maxLength={500} placeholder="Try archive retention" onChange={(e) => setQuery(e.target.value)}/><button type="submit">Retrieve</button></div>
    </form>
    <div className={css.result} role="status" aria-live="polite" aria-atomic="true">
      {best ? <><p className={css.kicker}>{passages[best.id].title} · cosine {best.score.toFixed(3)}</p><blockquote>{passages[best.id].text}</blockquote></>
        : <p>{submitted ? "No matching terms. Try access, archive, incident or source." : "Enter a query to retrieve a passage."}</p>}
    </div>
    <details className={css.details}><summary>Inspect the four source passages</summary><dl>{passages.map((p) => <div key={p.title}><dt>{p.title}</dt><dd>{p.text}</dd></div>)}</dl></details>
  </section>;
}
