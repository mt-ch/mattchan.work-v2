# Animation: GSAP with the Observer plugin for the Landing image stream

The desktop Landing image stream is driven by GSAP's ticker, with the Observer plugin turning wheel and touch input into a velocity boost that eases back to a constant base speed. ScrollTrigger is not used: the stream is not tied to page scroll, which the fixed Landing does not have. GSAP runs only in client components. This supersedes the "no animation library at baseline" decision in ADR 0007; CSS and `<ViewTransition>` remain the default for everything else, and `prefers-reduced-motion` disables autoplay and inertia.

Motion media queries (reduced motion, desktop breakpoint) live in `lib/motion`; components and motion modules read them from there rather than calling `matchMedia` directly.

## Amendment: GSAP also drives the Index

GSAP is no longer limited to the Landing stream. The Index uses it too, for the Identity card expanding into it (a clip-path reveal on separate opening and closing timelines): the Project list rows grow and shrink by height with GSAP tweens, and the open Reel scrolls on the GSAP ticker. The same rules hold: client components only, and reduced motion turns the motion off.
