# Motion principles

- Give the scene a stable silhouette. Camera motion is a slow lateral drift with a smaller, eased pointer offset. The camera keeps a consistent target.
- Ease particle state transitions with a frame-rate-independent exponential response. Per-point phase offsets break up the move without adding a CPU simulation.
- Drive surface and terrain motion from elapsed active time. Cap large deltas so a throttled or resumed browser cannot advance the scene by several seconds in one frame.
- Use demand rendering for paused, hidden and reduced-motion states. The paused pose remains inspectable. Direct particle control selects its destination pose immediately when motion is stopped.
- Honor changes to the OS preference at runtime. In reduced motion the camera and procedural time stop, and the particle button still selects either pose. Context loss replaces WebGL with a still.
