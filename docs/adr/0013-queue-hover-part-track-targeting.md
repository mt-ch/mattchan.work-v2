# Queue hover is Part; the hovered card is chosen by track geometry, not hit-testing

Part (see `GLOSSARY.md`) is the Queue's only hover effect. It won the comparison with Peel, Ripple and Tug, which are removed.

The card the mouse hovers is **not** the one the browser hit-tests under the pointer. Queue cards overlap heavily and shrink with distance, so far cards show only slivers, and Part moves the neighbours. With hit-testing, moving onto a parted neighbour hovered it, which slid it back out from under the pointer, and hover flickered.

- **Targeting is a pure function.** `targetCard` projects each card's resting centre through the stage's perspective and matches the pointer to the nearest point on the line through those centres.
- **Targeting follows the Bend.** The resting positions it reads are laid out on the bent track (ADR 0012), so cards, band and dead zone all follow the elbow while the visitor scrolls. `targetCard` takes no bend of its own: the bent card positions are its input, and at a bend of 0 it behaves as on the straight track.
- **Resting positions only.** Part offsets are ignored, so the effect can never move its own target.
- **Band and dead zone.** The pointer hovers only within `hoverBand` card heights of the track, and hover stays on the current card until the pointer is `hoverDeadZone` cards past halfway to the next.
- **Every frame.** Targeting runs from the tracked mouse position each frame, so cards sliding under a resting pointer are picked up. The drift pauses while the pointer is inside the band.
- **Sliding gap.** Hover state is a continuous card index plus an amount. The index springs toward the targeted card (snapping when hover starts from nothing). Each card's push is a smooth function of its signed distance from that index, so the gap slides through a card without a jump. The shift is the clear gap × `hoverReveal` × side: 1 for nearer (covering) neighbours and `hoverFarShare` for farther ones, so reveal 1 just clears the hovered card.
- **Focus and touch.** Keyboard focus takes priority over the pointer. Focus caused by a mouse press is not counted. Touch does not target.

The cost: the hovered card can differ from the element under the pointer, for example in a gap inside the band, where a click opens nothing, or on a parted neighbour, where a click opens that neighbour.
