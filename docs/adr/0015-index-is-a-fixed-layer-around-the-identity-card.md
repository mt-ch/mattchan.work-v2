# The Index is a fixed layer around the Identity card, not a native `<dialog>`

The Identity card is one element that expands in place into the Index (see `GLOSSARY.md`), rather than a second, expanded card in a modal `<dialog>` grown from the first. The card lives in a fixed layer above the Landing at all times; opening the Index unfolds that same card and brings in the Project list beside it. Two cards swapping can never feel seamless: content changes mid-motion, the two drift out of step, and both have to be kept in sync.

A native modal `<dialog>` can't hold an element that also sits on the Landing while closed, so the Index gives up the browser's top layer, focus trap and Esc handling and does them itself:

- **Modality.** The open Index is `role="dialog"` with `aria-modal`, and the rest of the Landing is made `inert`, which traps focus and hides it from assistive tech.
- **Esc and back.** Esc closes the Index through the same path as the card's toggle; the `?index` URL and back button behave as in ADR 0014, which this keeps.
- **One toggle.** The card's Expand button becomes its Close button, so focus stays on it across opening and closing with no focus-return step.

## Considered Options

- **Two cards in a modal `<dialog>`, grown with GSAP Flip.** What we had. Dropped because the swap showed: the expanded card lost availability and email, rewrapped its text as Flip animated width and height, and narrowed from four columns to three.
- **Keep the `<dialog>` and move the card into it on open.** Rejected: reparenting the node remounts it (losing its state) and the top-layer promotion is a visible jump.
