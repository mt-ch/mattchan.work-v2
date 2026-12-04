# PROTOTYPE: refined Part hover — throwaway

Answers: does track-geometry targeting fix off-centre hover, and does a sliding,
springy, uneven reveal gap with stepped-back neighbours feel better than today's Part?

Run `pnpm dev`, open `/?debug&variant=C`. Switch variants with the bottom bar or `[` / `]`.

- **A** Part as merged: hover from the DOM hit-test, fixed gap, ease out then in.
- **B** Track targeting only: hover from the on-screen track (band + dead zone), old Part.
- **C** Refined Part: B's targeting + sliding sprung gap + reveal sizing + uneven part + step back.

`?debug` also draws the on-screen track, the hover band and the live readout.
Lives on branch `mt-ch/part-hover-prototype`; never merge it.
