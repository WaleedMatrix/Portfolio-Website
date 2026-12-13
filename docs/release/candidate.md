# Release candidate review

**Intelligence in Motion 1.0.0-rc.1** is a local candidate for human review. Its baseline is the graphics sandbox tagged `v0.1.0`. The release branch is `release/intelligence-in-motion-rc1`.

## Visual review

Three computer-generated concept proofs were compared before selecting the folded filament. The selected artwork uses a pre-rendered lighting and depth pass with live WebGL displacement. It maintains the same shape in the immediate static fallback. [Concept comparison](../design/hero-art.md)

Initial inspection at 1440 × 900, 820 × 1180 and 390 × 844 exposed a shader precision mismatch and a portrait tablet layout that left too much empty space above the title. Matching precision across shader stages restored live rendering. The tablet now gives the title its own upper region and the artwork a lower field. A shorter mobile footer separates the caption from the pause control. [First tablet composition](screenshots/review-tablet.png) · [Revised tablet](screenshots/home-tablet.png) · [Revised mobile](screenshots/home-mobile.png)

The next review covered both case studies, the interactive lab, the résumé, and the entire homepage scroll sequence. The selected-work section now preserves readable contrast throughout its scroll animation. The monogram uses a geometric silhouette so its visible label and accessible name agree. Camera movement stops when less than five percent of the hero remains visible. Reduced motion preserves the resting composition and removes page transitions. [Desktop homepage](screenshots/home-desktop.png) · [Full scroll](screenshots/home-full-desktop.png) · [Mobile case study](screenshots/fleetmind-mobile.png) · [Mobile lab](screenshots/lab-mobile.png)

## Acceptance evidence

| Area | Evidence |
| --- | --- |
| Portfolio and navigation | Eight public pages, four homepage sections, printable résumé, working project links, two case studies and direct graphics routes. The browser suite checks page headings, titles, descriptions, viewport width, anchor destinations and external responses. |
| Verified content | The owner supplied the identity and specialization. Case-study implementation, examples and metrics are attributed to public repository revisions. The contact destination is the public portfolio issue tracker and prompts visitors to sign in to post. [Source ledger](../research/case-study-sources.md) |
| Interactive AI | Keyboard-driven sensor changes exercise three classifier outcomes. Retrieval covers source matches, an unrelated query and an empty query. Both operate on disclosed synthetic inputs. [Methods](../research/ai-lab.md) |
| Accessibility | Desktop and mobile WCAG 2/2.1 A and AA axe scans on all eight routes, keyboard skip/focus and lab tests, print action, reduced-motion and WebGL-disabled checks. The PDF output uses the visitor’s browser print dialog. |
| Rendering | Original artwork, three graphics studies, explicit pause, hidden-tab suspension, still fallbacks, density and quality controls. Forced context loss and all three graphics quality tiers are covered in the separate regression suite. |
| Production | ESLint, TypeScript and Next production generation run locally. The app uses local assets and a configurable site origin. The browser suite validates canonical and sitemap URLs when SITE_URL is set. |
| Evidence and limits | [Portfolio browser results](qa.json) · [Graphics regression](graphics/browser-results.json). Tests use headless Edge on Intel UHD Graphics 620. Tablet and phone measurements use emulated viewports. Samples use two seconds of warm-up and five seconds of Fiber or hero render callbacks. Physical devices, assistive-technology user studies and sustained thermal performance remain untested. |

## Launch and handoff

The final portfolio run completed 24 route/viewport checks, 16 accessibility audits and 28 link checks, including six external links. It recorded zero automated WCAG violations and zero browser errors. The hero averaged 60.0 FPS on each viewport, with p95 frame intervals of 17.4 ms desktop, 17.3 ms tablet and 17.1 ms mobile. The three desktop graphics studies averaged 59.0–60.0 FPS. Chromium reported unused route-style preloads, and Three.js reported its upstream Clock deprecation.

Run `npm.cmd ci` and `npm.cmd run dev` for local review. Build with the approved production `SITE_URL` before deploying. The contact section intentionally uses public GitHub collaboration. No personal email, employment history or private credentials were supplied for publication. [Build and QA commands](../../README.md)
