# Homepage filament study

Three original parametric surfaces were rendered with the same camera, directional light and thread shader to compare their silhouettes. The comparison reads left to right. [Concept proofs](filament-directions.webp)

| Direction | Finding |
| --- | --- |
| Open stream | Its narrow waist and long horizontal path suit a transition. The ends compete with the left-aligned homepage title. |
| Orbital shell | The concentric form has a strong center but its uniform outline recedes beside large display type. |
| Folded filament | The tilted aperture and crossing fold give the eye a path around a bright near edge and into a dark interior. The asymmetric footprint balances the left-hand title. |

The selected surface combines a three-lobed radial warp, a rotating cross section and shallow pleats. A software depth buffer resolves overlapping sheets. The studio pass evaluates normal-dependent lighting, longitudinal fibers, cross fibers and a narrow reflected key. The first proof lost its front fold at mobile scale. The second pass widened the lit threads, increased the brightness range and concentrated a pale reflection along the folded edge.

The homepage ships the original radiance plate and a matching half-resolution depth map. A single WebGL 2 draw samples those assets on a 72 × 52 grid, producing small depth-dependent shifts under the pointer and a slow traveling reflection. This is a fixed-view relief with limited parallax. The static composition renders with the HTML and serves as the reduced-motion and context-loss view. The animation suspends offscreen, on hidden tabs and on explicit pause. CSS gives portrait screens a lower, wider crop.

Regenerate the plate, depth map and concept strip with `node scripts/render-filament.mjs --concepts`. The script uses Sharp from the installed Next.js stack. The live renderer uses native WebGL 2 and has no additional runtime dependency.
