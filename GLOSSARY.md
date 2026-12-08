# mattchan.work v2

A recruiter/client-facing professional portfolio showcasing projects and background. Not a blog or writing platform. A reskin of v1 with a new frontend, Figma-designed visuals and a trimmed Sanity schema (see `docs/adr/`).

## Language

**Project**:
A showcased body of work with its own detail page (the Work page), covering what was built, the role played, and technologies used. Carries a `discipline` (string[]). The Work page labels `discipline` as "Deliverables".
_Avoid_: Case study, work sample

**Engagement**:
How a Project was taken on: Independent, Client, Agency or Personal. The Work page labels it "Type".

**Featured Project**:
A Project flagged to appear on the Landing page, as distinct from Projects that only appear in the full listing.
_Avoid_: Highlighted project, pinned project

**About**:
The singleton record holding site-owner profile information, including `availability`. Exactly one instance ever exists. The Work page's About section is the Project summary, not this record.
_Avoid_: Bio, profile

**Content Block**:
A single item in an ordered, editable block array (for example a Project's story). Section navigation on a Work page is derived from block headings.
_Avoid_: Section, module

**Row**:
A Content Block in a Project's story holding one or two cells side by side. Its number of cells always matches its column count.
_Avoid_: Section, band

**Cell**:
One item inside a Row: an image, a video or text. Rows may mix cell types freely.
_Avoid_: Tile, column

**Landing**:
The single-page overview at `/`, made of sections designed in Figma.

**Landing overlay**:
The captions laid over the Queue around the Landing's edges, keeping clear of the bottom-left and top-right corners the Queue's diagonal runs through: the identity card (with availability) top-left, the focused or hovered piece's caption and counter in the middle row, and socials bottom-right.
_Avoid_: HUD, layover

**Queue**:
The diagonal fan of uniform 4:5 cards on the Landing, one card per Playground piece in Sanity order, wrapping by modulo. Cards further from the focus card are smaller, fainter and angled.
_Avoid_: Tile (a Queue item is a card), carousel, stream

**Card**:
One item of the Queue: a Playground piece shown at 4:5 and linking to its Project. The card at the focus point is the focus card.
_Avoid_: Tile, Cell

**Part**:
The Queue's hover effect: a gap centred on a continuous position that springs toward the hovered card. Cards around that position slide along the track away from it, while the card at the position keeps its slot. Under reduced motion nothing moves and the card nearest the position brightens.
_Avoid_: Peel, spread

**Bend**:
The elbow the Queue's track takes at the focus card while the visitor scrolls; straight while it drifts.
_Avoid_: Wave, curve

**Playground piece**:
A single image or video shown in the Queue, with its orientation (portrait 4:5 or landscape 3:2), the Project it belongs to and an optional one-line caption shown on the Landing overlay. Its own document in Sanity, and the only source of Queue content. The Playground canvas it was first made for has been removed (see ADR 0011), but the document type keeps its name.
_Avoid_: Tile, Card (a card is how a piece appears in the Queue)

**Identity card**:
The card at the top-left of the Landing holding the site owner's name, headline, availability and email. Clicking it expands it in place into the Index: it is the same card throughout, keeping everything it showed and unfolding About and the New piece below.
_Avoid_: Profile card, header, about card

**Index**:
The overlay on the Landing made of the expanded Identity card (with the About bio and the New piece) beside the Project list (see ADR 0014). It is not a separate panel laid over the card: the card itself expands. An overlay, not a page.
_Avoid_: Drawer, modal, menu, about page

**Project list**:
The list of every Project inside the Index, headed "Work", one row per Project linking to its Work page. One row at a time is open, showing that Project's Reel; the open row moves on by itself in a loop, and deliberately hovering (not rows sliding under a still pointer) or focusing a row opens it instead.
_Avoid_: Feed, archive, project index, accordion, Work panel

**Reel**:
The horizontal strip of a Project's story images that scrolls by itself inside its open Project list row.
_Avoid_: Carousel, gallery, marquee

**New piece**:
The single Playground piece shown at the foot of the expanded Identity card, chosen in About or, when none is chosen, the first Playground piece.
_Avoid_: Latest post, featured, spotlight

**Work page**:
A Project's detail page. Pertemps is the template.
