// Local modules
import { captionFor, captionedIndex, formatCounter } from "./queue-caption";
import type { Piece } from "./queue-data";
import type { QueueReading } from "./queue-tick";

/** Shared look of the two middle-row captions of the Landing overlay. */
const CAPTION =
  "type-mono-caption pointer-events-none fixed top-1/2 z-10 hidden -translate-y-1/2 text-foreground uppercase mix-blend-difference lg:block";

/**
 * The Landing overlay's middle row: the described piece's caption on the
 * left, and on the right its counter with a [SCROLL] prompt. It follows the hovered card, otherwise
 * the focus card, and swaps its text instantly. Desktop only; hidden from
 * assistive tech, since each card already carries its Project in its label.
 *
 * @param props.pieces - Playground pieces, in Sanity order.
 * @param props.reading - This frame's position and hovered card.
 * @returns The two captions, or nothing when there are no pieces.
 */
export function QueueCaptions({
  pieces,
  reading,
}: {
  pieces: Piece[];
  reading: Pick<QueueReading, "position" | "hovered">;
}) {
  const index = captionedIndex({ ...reading, count: pieces.length });
  if (index === null) return null;

  return (
    <>
      <p
        data-landing-caption
        aria-hidden
        className={`${CAPTION} left-xs max-w-1/3 truncate`}
      >
        {captionFor(pieces[index])}
      </p>
      <p
        data-landing-caption
        aria-hidden
        className={`${CAPTION} right-xs tabular-nums`}
      >
        {formatCounter(index, pieces.length)} [SCROLL]
      </p>
    </>
  );
}
