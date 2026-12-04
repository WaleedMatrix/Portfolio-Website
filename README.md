# Intelligence in Motion

**Intelligence in Motion** explores how computational forms can express intelligence through motion. The graphics direction pairs a dark, cinematic atmosphere with cyan detail, titanium surfaces, and precise typography. The long-term project is a personal AI engineering portfolio.

## Development status

Task 001 is complete as the **v0.1.0 graphics R&D baseline**. It contains three independently accessible WebGL studies on particle systems, parametric sculpture, and procedural terrain. This milestone establishes rendering, motion controls, responsive fallbacks, and a reproducible benchmark. Artistic refinement is pending for this milestone.

The original desktop production run averaged 59.8–60.0 FPS on the Balanced tier in short samples on a Dell XPS 13 9370 with Intel UHD Graphics 620. Mobile captures used browser emulation on that machine. [Benchmark method, results, and screenshots](docs/research/performance-benchmarks.md)

## Technology stack

| Layer | Version |
| --- | --- |
| Framework | Next.js 16.5.0 |
| UI | React and React DOM 19.3.1 |
| Language | TypeScript 6.0.3 |
| Rendering | Three.js 0.187.0 and React Three Fiber 9.8.2 |
| Shaders | WebGL 2 with GLSL ES 3.00 |
| Browser validation | Playwright 1.65.2 |

The npm lockfile pins the dependency graph. [Change history](CHANGELOG.md) · [Stack evaluation](docs/research/graphics-experiments.md)

## Run locally

Use Node.js 22 or later and npm. In Windows PowerShell, use `npm.cmd` if script execution is restricted.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [the local lab](http://localhost:3000). Each study also has a direct URL:

- [Particle Intelligence](http://localhost:3000/experiments/particle-intelligence)
- [Computational Sculpture](http://localhost:3000/experiments/computational-sculpture)
- [Digital Terrain](http://localhost:3000/experiments/digital-terrain)

Use **Quality** to change geometry budgets and pixel ratio. In Particle Intelligence, **Particles** overrides the tier’s density and **Disperse** toggles the form. Mouse movement shifts the camera. **Pause** freezes animation. The lab honors reduced motion and shows a still if WebGL 2 is unavailable.

## Checks and production preview

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd run start
```

With either server running, use `npm.cmd run validate:browser`. It uses installed Microsoft Edge by default and writes captures and raw frame data under `docs/research/`. Set `LAB_URL` if the server uses another port. Set `LAB_BROWSER` to an installed Chromium channel such as `chrome`, or `LAB_SOFTWARE=1` to explicitly measure SwiftShader. Optionally set `LAB_WRITE_STILLS=1` to refresh the stage-only fallback assets from a running server.

## Design and results

- [Creative direction](docs/design/creative-direction.md)
- [Storyboard](docs/design/storyboard.md)
- [Motion principles](docs/design/motion-principles.md)
- [Experiment findings and stack evaluation](docs/research/graphics-experiments.md)
- [Benchmark results, screenshots, and acceptance status](docs/research/performance-benchmarks.md)
