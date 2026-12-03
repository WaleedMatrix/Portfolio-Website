# Graphics experiments

## Stack evaluation

Registry stable tags and peer metadata were checked on 2026-12-04. The committed lockfile is the installed combination, verified without peer overrides. Node.js 22.17.1 was used for validation.

| Technology | Evaluated version | Decision |
| --- | --- | --- |
| Next.js | 16.5.0 | Installed. Static App Router routes and a client-only canvas module. |
| React / React DOM | 19.3.1 | Installed. Satisfies Next.js and Fiber's React peer range of `>=19 <19.4`. |
| TypeScript | 7.0.2 latest, 6.0.3 selected | Installed 6.0.3 to satisfy the verified `>=4.8.4 <6.1.0` range in eslint-config-next 16.5.0. |
| Three.js | 0.187.0 | Installed. WebGL 2 backend, geometry utilities and shader lifecycle. |
| React Three Fiber | 9.8.2 | Installed. React renderer, viewport sizing and frame scheduling. |
| Drei | 10.7.9 | Its peer ranges accept the chosen React, Three and Fiber versions. Evaluated from package metadata. |
| GSAP | 3.15.1 | Evaluated for authored transitions. The sandbox uses elapsed time and damped interpolation, which require no animation runtime. |
| GLSL | GLSL ES 3.00 backend | Three’s ShaderMaterial adapts its legacy-style shader declarations to the WebGL 2 GLSL ES 3.00 interface. |

References: [Next.js registry distribution](https://www.npmjs.com/package/next), [Fiber registry distribution](https://www.npmjs.com/package/@react-three/fiber), [Drei registry distribution](https://www.npmjs.com/package/@react-three/drei), [GSAP registry distribution](https://www.npmjs.com/package/gsap), [TypeScript releases](https://www.typescriptlang.org/download/), [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer), [ShaderMaterial](https://threejs.org/docs/pages/ShaderMaterial).

Drei and GSAP are omitted from runtime dependencies. There are no remote textures, models or fonts. Geometry and shaders load in a client-only chunk. Playwright is used for validation.

## Scene findings

| Study | Implementation | Visual strengths | Visual weaknesses |
| --- | --- | --- | --- |
| A | Eleven seeded strands, with two static point-position attributes and a GPU morph. The fragment shader masks circular sprites and attenuates them by camera depth. | Distinct silhouette, strong negative space and an explicit organized/dispersed interaction. | Low density thins the outer contours. The dispersed cloud has a weaker focal point. |
| B | Three indexed parametric ribbons in one draw. The vertex shader deforms the surface and calculates normals with finite differences. The fragment shader simulates a broad key, narrow reflection and teal rim. | The folds and open center read as an object, and small movement shifts the reflections. | Some ribbon crossings intersect. The narrow highlights show aliasing at low resolution. The reflections are analytic, without an environment map. |
| C | One displaced mesh. Harmonic ridges, derivative-filtered contours, analytic fog and a slow camera drift. | Clear foreground and horizon with a distinct topographic texture. | Low tessellation can make foreground contours angular. The landscape fills more screen area, which should factor into GPU testing. |

## Rendering budgets

| Tier | DPR ceiling | Default points | Sculpture triangles | Terrain triangles |
| --- | ---: | ---: | ---: | ---: |
| Low | 0.85 | 6,000 | 5,400 | 14,450 |
| Balanced | 1.25 | 16,000 | 15,300 | 36,450 |
| High | 1.50 | 32,000 | 31,680 | 72,200 |

The point density override reaches 48,000. Antialiasing, shadows and post-processing are disabled. Geometry buffers are disposed on replacement and unmount. Fiber owns the shader materials and tears down the renderer on route exit. Each stage uses one draw for its geometry. The capability probe releases its temporary context through the loss extension when available. The live canvas switches to a responsive WebP still if initialization fails or the context is lost. Reloading attempts initialization again.

## Recommendation

Use A as the lead direction for the portfolio. Its state change communicates the concept directly, and its composition leaves usable room for text. Carry forward the static pose, pause support and adjustable density. Use B selectively as an art object after resolving ribbon intersections. Reserve C for a landscape-scale sequence where its wide composition earns the screen space. Use the target laptop results to set the default quality tier before production work starts.
