"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./HeroArt.module.css";
import { createFilamentRenderer } from "./filamentRenderer";

export default function HeroArt() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const schedule = useRef<() => void>(() => {});
  const [mode, setMode] = useState<"still" | "live" | "paused" | "reduced">("still");
  useEffect(() => {
    const surface = canvas.current;
    const viewport = host.current;
    if (!surface || !viewport) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const parent = viewport.parentElement;
    let intersecting = true;
    let disposed = false;
    let generation = 0;
    let frame = 0;
    let previous = 0;
    let time = 0;
    let targetX = 0, targetY = 0, x = 0, y = 0;
    let renderer: Awaited<ReturnType<typeof createFilamentRenderer>> | null = null;
    const samples: number[] = [];
    const benchmarking = new URLSearchParams(window.location.search).has("benchmark");
    if (benchmarking) Object.assign(surface, { labFrames: samples });
    function tick(now: number) {
      frame = 0;
      if (!renderer || !intersecting || document.hidden || preference.matches || paused.current) return;
      const delta = previous ? Math.min((now - previous) / 1000, 0.06) : 0;
      previous = now;
      time += delta;
      x += (targetX - x) * (1 - Math.exp(-3 * delta));
      y += (targetY - y) * (1 - Math.exp(-3 * delta));
      renderer.draw(time, x, y);
      if (benchmarking && samples.length < 7200) samples.push(now);
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (renderer && !paused.current && !preference.matches && intersecting && !document.hidden) frame = requestAnimationFrame(tick);
    }
    schedule.current = sync;
    async function load() {
      const version = ++generation;
      renderer?.dispose();
      renderer = null;
      sync();
      if (preference.matches) {
        setMode("reduced");
        return;
      }
      setMode("still");
      try {
        const result = await createFilamentRenderer(surface!);
        if (disposed || version !== generation) { result?.dispose(); return; }
        if (!result) return;
        renderer = result;
        renderer.draw(time, x, y);
        setMode(paused.current ? "paused" : "live");
        sync();
      } catch { /* The server-rendered artwork remains visible if GPU setup fails. */ }
    }
    function pointer(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !parent) return;
      const box = parent.getBoundingClientRect();
      targetX = (event.clientX - box.left) / box.width * 2 - 1;
      targetY = (event.clientY - box.top) / box.height * 2 - 1;
    }
    function leave() { targetX = 0; targetY = 0; }
    function lost(event: Event) {
      event.preventDefault();
      generation++;
      renderer?.dispose();
      renderer = null;
      setMode("still");
      sync();
    }
    const observer = new IntersectionObserver(([entry]) => { intersecting = entry.isIntersecting && entry.intersectionRatio >= 0.05; sync(); }, { threshold: [0, 0.05] });
    observer.observe(viewport);
    const resize = new ResizeObserver(() => renderer?.draw(time, x, y));
    resize.observe(surface);
    parent?.addEventListener("pointermove", pointer, { passive: true });
    parent?.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", sync);
    preference.addEventListener("change", load);
    surface.addEventListener("webglcontextlost", lost);
    surface.addEventListener("webglcontextrestored", load);
    void load();
    return () => {
      disposed = true;
      generation++;
      cancelAnimationFrame(frame);
      renderer?.dispose();
      resize.disconnect();
      observer.disconnect();
      parent?.removeEventListener("pointermove", pointer);
      parent?.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", sync);
      preference.removeEventListener("change", load);
      surface.removeEventListener("webglcontextlost", lost);
      surface.removeEventListener("webglcontextrestored", load);
      schedule.current = () => {};
    };
  }, []);
  const dynamic = mode === "live" || mode === "paused";
  return <div className={styles.host} ref={host} data-art-mode={mode}>
    <div className={styles.plate} aria-hidden="true">
      <Image className={styles.still} src="/art/filament.webp" alt="" width={1440} height={1040}
        loading="eager" fetchPriority="high" unoptimized style={{ visibility: dynamic ? "hidden" : "visible" }} />
      <canvas ref={canvas} className={styles.surface} style={{ visibility: dynamic ? "visible" : "hidden" }} />
    </div>
    {dynamic && <button type="button" className={styles.control} aria-label={mode === "paused" ? "Resume artwork animation" : "Pause artwork animation"}
      onClick={() => { paused.current = !paused.current; setMode(paused.current ? "paused" : "live"); schedule.current(); }}>
      <span aria-hidden="true">{mode === "paused" ? "▷" : "Ⅱ"}</span>
    </button>}
  </div>;
}
