# Queue bends at the focus card by added scroll speed

While the visitor scrolls, drags, swipes or uses the arrow keys, the Queue's track takes a **Bend** (see `GLOSSARY.md`): an elbow at the focus card, with both arms near-straight and turned toward the same side. The goal is motion that stays uniform and linear in feel while the line is not always perfectly straight.

- **No per-card lag.** Lagged waves (a trailing rope, a depth ripple, a domino hinge) were prototyped and rejected: delaying each card by a different amount breaks the sense that the Queue is one object. So were other track shapes (an arc, a horizon, an S-curve) and rolling cards to follow the track. The losing variants live on the `mt-ch/bend-prototype` branch, kept for reference and never merged.
- **Centred on the focus card.** The curvature is a bell at the focus point, so the focus card never moves and is the pivot. Cards stay evenly spaced by arc length and stay upright.
- **Straight while it drifts.** There is no bend at rest. Only added speed counts: the measured speed minus the drift's current contribution, including while the drift eases back in. That share of `bendFullSpeed` goes through `tanh`, so a hard flick never reaches a visible ceiling.
- **A damped spring follows it.** It builds over `bendEase` and releases over `bendRelease`, with damping `1 - bendOvershoot`, so it swings a little past straight before settling. The bend is held within -1 to 1, and the frame time is clamped.
- **Layout stays pure.** This amends the inputs of ADR 0010's `layoutQueue`: it also takes the bend, -1 to 1. The spring's state lives in a pure stepper beside the motion stepper, run by the position hook.
- **Context.** Narrow screens get half of `pathBend`; reduced motion gets none.
