# Intelligence in Motion

A local graphics R&D sandbox for three procedural WebGL studies.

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
