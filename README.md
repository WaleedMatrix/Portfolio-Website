# Intelligence in Motion

Muhammad Waleed’s AI engineering portfolio pairs an original interactive filament study with two source-verified case studies, local AI experiments and a printable résumé.

## Run

Use Node.js 22 or later. On Windows PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [the portfolio](http://localhost:3000). Routes include `/work/fleetmind`, `/work/bankintel-ai`, `/lab`, `/resume`, and the three standalone graphics studies under `/experiments`. The homepage includes About and Contact. Contact uses the public GitHub issue tracker.

## Release validation

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd run start -- --hostname 127.0.0.1 --port 3011
```

With the production server running, use a second terminal:

```powershell
$env:LAB_URL='http://127.0.0.1:3011'
npm.cmd run validate:portfolio
npm.cmd run validate:browser
```

The browser suites use installed Microsoft Edge by default. Set `LAB_BROWSER` to another installed Chromium channel if needed. The portfolio suite exercises links (including external destinations), viewport layouts, keyboard workflows, local model outputs, static graphics fallbacks, accessibility and frame pacing. The graphics regression suite tests quality changes, pause, visibility and context loss. Results are saved under `docs/release/`.

## Deployment configuration

The candidate uses the Next.js production server. Set `SITE_URL` to the approved public origin before building for deployment so the sitemap and robots metadata point to that domain. Project images, shaders, AI demonstrations and the hero’s static fallback are served locally. The résumé can be printed or saved as a PDF through the browser.

## Research and provenance

- [Release candidate report and screenshots](docs/release/candidate.md)
- [Release work log](docs/release/plan.md)
- [Case-study evidence](docs/research/case-study-sources.md)
- [AI lab methods](docs/research/ai-lab.md)
- [Art direction and concept comparison](docs/design/hero-art.md)
- [Original graphics baseline at v0.1.0](docs/research/performance-benchmarks.md)
