# Performance benchmarks

## Test environment

On 2026-12-04, the production sandbox ran locally on a Dell XPS 13 9370 with an Intel Core i7-8550U, 16 GB RAM and Windows 11. Edge 158.0.4370.45 ran headless through ANGLE’s Direct3D 11 backend on Intel UHD Graphics 620. The desktop profile used a 1440 × 900 CSS viewport at device scale 1. Mobile emulation used a 390 × 844 CSS viewport with touch and a Pixel 7 browser profile on the same laptop.

Playwright opened each production route, warmed each setting for two seconds, then sampled the Fiber render loop for five seconds. FPS is the number of frame intervals divided by their elapsed duration. The 95th percentile reports spacing between render callbacks in milliseconds. These measure browser frame scheduling, which includes stalls, and do not isolate GPU execution time. [Raw browser results](browser-results.json)

## Measured results

Each cell shows mean FPS / p95 frame interval in ms.

| Experiment | Desktop Low | Desktop Balanced | Desktop High | Mobile emulation Low |
| --- | ---: | ---: | ---: | ---: |
| Particle Intelligence | 60.0 / 22.0 | 60.0 / 22.4 | 59.9 / 25.1 | 59.6 / 25.0 |
| Computational Sculpture | 60.2 / 24.0 | 59.8 / 25.8 | 60.0 / 23.5 | 60.0 / 26.8 |
| Digital Terrain | 59.6 / 22.5 | 60.0 / 20.7 | 60.0 / 21.0 | 59.6 / 24.4 |

The desktop Low backing store was 1124 × 518. Balanced and High both used 1322 × 610 at device scale 1 and differed in geometry density. Mobile Low used 302 × 400. Average cadence was close to 60 FPS across the short run. The p95 intervals show uneven pacing, and a display scale above 1 could widen the differences between tiers.

## Browser captures

| Experiment | Desktop | Mobile emulation |
| --- | --- | --- |
| Particle Intelligence | [1440 × 900](screenshots/particle-intelligence-desktop.png) | [390 px wide](screenshots/particle-intelligence-mobile.png) |
| Computational Sculpture | [1440 × 900](screenshots/computational-sculpture-desktop.png) | [390 px wide](screenshots/computational-sculpture-mobile.png) |
| Digital Terrain | [1440 × 900](screenshots/digital-terrain-desktop.png) | [390 px wide](screenshots/digital-terrain-mobile.png) |

[Digital Terrain with WebGL disabled](screenshots/webgl-disabled.png). Mobile captures include the full page where the settings extend below the viewport.

## Acceptance status

| Criterion | Result |
| --- | --- |
| Three standalone experiments | Passed. Direct URLs, root redirect and switching checked in Edge. |
| Development and production | Passed. All dev routes returned HTTP 200 and rendered. Production build prerendered all three routes and served the browser run. |
| Lint and TypeScript | Passed with `npm.cmd run lint` and `npm.cmd run typecheck`. |
| Quality, DPR and particle controls | Passed. Three desktop tiers measured, mobile Low default verified, and 48,000-point override exercised. |
| Pause and visibility | Passed. Explicit pause and controlled hidden state stopped continuous frames. Resume restarted the frame loop. |
| Reduced motion | Passed on all three routes. A updates to another still when selected, and runtime preference changes were exercised. |
| WebGL fallback | Passed. Forced context loss unmounted the canvas. A separate browser with WebGL disabled showed stills on all routes. |
| GPU resource cleanup | Geometry disposal verified in the source and Fiber’s renderer teardown inspected. Long-running GPU memory profiling was outside this run. |
| Screenshots and browser console | Seven captures saved. No console errors or uncaught page errors. The run recorded warnings for Fiber’s use of deprecated Three.js Clock and for loss-extension availability during teardown. |

## Coverage limits

Each configuration has one short sample. Sustained thermal behavior, battery power, 4K displays, physical phones and other browser engines were outside this run. Pixel 7 emulation exercises layout, touch configuration and the Low quality default on Intel hardware. The 48,000-particle override was exercised functionally and was outside the timed runs. The background-tab test dispatched a controlled visibility event and confirmed that animation stopped and resumed.
