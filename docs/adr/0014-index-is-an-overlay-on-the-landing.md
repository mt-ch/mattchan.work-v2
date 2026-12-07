# Index is an overlay on the Landing, not a route

The Index (see `GLOSSARY.md`) is an opaque overlay on the Landing, opened by the Identity card, not a page of its own. The Queue stays the Landing at `/` (ADR 0011), and the Index grows out of the card the visitor clicked, so it has to share the Landing's tree.

- **State lives in an `?index` search parameter.** Opening the Index pushes a history entry with `?index`; closing it removes the parameter. Links to `/?index` load with the Index open, and the back button closes it.
- **The Queue stays mounted.** While the Index is open the Queue is hidden and its motion paused, then resumes as it was when the Index closes.
- **Only the open state is in the URL.** Which Project list row is open, and where its Reel has scrolled to, are local state; reopening the Index starts again from the first Project.

## Considered Options

- **A standalone route (`/index`).** Rejected: navigating away unmounts the Landing, so the card can't grow into the Index and the Queue restarts on the way back.
- **An intercepted route (`@modal` with `(.)index`).** Rejected: it keeps the Landing mounted on soft navigation but adds a parallel-route slot and a second full page for hard loads, all for a single overlay. A search parameter gives the same linking and back-button behaviour with neither.
