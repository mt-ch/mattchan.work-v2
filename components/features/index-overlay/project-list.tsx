"use client";

// React and Next.js
import type { FocusEvent } from "react";

// Local modules
import type { ProjectRow } from "./index-view";
import { RowReel } from "./row-reel";
import { useReelCycle } from "./use-reel-cycle";
import { WorkLink } from "./work-link";

/**
 * One Project list row, showing its Reel while open.
 *
 * @param props.row - The row.
 * @param props.isOpen - Whether this is the open row.
 * @param props.onHover - Called with the row's key when it is hovered or focused.
 * @returns The list item.
 */
function ProjectListRow({
  row,
  isOpen,
  onHover,
}: {
  row: ProjectRow;
  isOpen: boolean;
  onHover: (key: string) => void;
}) {
  return (
    <li data-open={isOpen} className="border-b border-muted/30">
      <WorkLink
        slug={row.slug}
        title={row.title}
        year={row.year}
        disciplines={row.disciplineLabel}
        onHover={() => onHover(row.key)}
      >
        <RowReel open={isOpen} frames={row.frames} />
      </WorkLink>
    </li>
  );
}

/**
 * The Project list: every Project as a row linking to its Work page. One row
 * at a time is open, showing its Reel, and the open row moves on by itself;
 * hovering or focusing a row opens it.
 *
 * @param props.rows - The rows to show, in order.
 * @param props.shown - Whether the Index is on screen, including while it closes.
 * @param props.settled - Whether the open motion has settled with the Index open.
 * @returns The list.
 */
export function ProjectList({
  rows,
  shown,
  settled,
}: {
  rows: ProjectRow[];
  shown: boolean;
  settled: boolean;
}) {
  const { open, hover, leave, listRef } = useReelCycle(rows, {
    shown,
    settled,
  });

  /** Counts focus leaving the list, not moving between its rows, as leaving. */
  const handleBlur = (event: FocusEvent<HTMLUListElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) leave();
  };

  return (
    <ul
      ref={listRef}
      aria-label="Projects"
      className="flex flex-col"
      onPointerLeave={leave}
      onBlur={handleBlur}
    >
      {rows.map((row) => (
        <ProjectListRow
          key={row.key}
          row={row}
          isOpen={row.key === open}
          onHover={hover}
        />
      ))}
    </ul>
  );
}
