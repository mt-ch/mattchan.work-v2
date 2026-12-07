// Local modules
import type { Piece } from "./queue-data";
import { wrapIndex } from "./queue-layout";

/**
 * Which piece the Landing overlay's middle row describes: the hovered or
 * focused card when there is one, otherwise the focus card.
 *
 * @param input.position - Scroll position as a fractional card index; the focus card is the nearest integer.
 * @param input.hovered - Key of the hovered or focused card (its unwrapped index), or null.
 * @param input.count - How many pieces the Queue has.
 * @returns The piece's index, or null when there are no pieces.
 */
export function captionedPiece(input: {
  position: number;
  hovered: string | null;
  count: number;
}): number | null {
  const { position, hovered, count } = input;
  if (count <= 0) return null;

  const card = hovered === null ? Math.round(position) : Number(hovered);

  return wrapIndex(card, count);
}

/**
 * The middle-right counter of the Landing overlay: which piece of how many.
 *
 * @param index - The piece's index, from zero.
 * @param count - How many pieces the Queue has.
 * @returns The one-based position and total, zero-padded to at least two digits, e.g. `07 / 24`.
 */
export function formatCounter(index: number, count: number): string {
  const width = Math.max(2, String(count).length);

  return `${String(index + 1).padStart(width, "0")} / ${String(count).padStart(width, "0")}`;
}

/**
 * The middle-left caption of the Landing overlay for one piece.
 *
 * @param piece - The piece's Project title and its own caption.
 * @returns The caption, then the Project, e.g. `Booking flow, mobile — Pertemps`; without a caption, the Project, then its disciplines.
 */
export function captionFor(
  piece: Pick<Piece, "title" | "caption" | "disciplines">,
): string {
  const caption = piece.caption?.trim();
  if (caption) return `${caption} — ${piece.title}`;

  // Disciplines are joined the way the Work pages join them
  const disciplines = (piece.disciplines ?? []).join(" + ");

  return disciplines ? `${piece.title} — ${disciplines}` : piece.title;
}
