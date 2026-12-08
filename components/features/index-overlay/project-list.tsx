"use client";

// React and Next.js
import type { FocusEvent, Ref } from "react";

// Local modules
import type { IndexMotion } from "./index-phase";
import type { ProjectRow } from "./index-view";
import { preloadReel } from "./reel";
import type { ReelCycleInput } from "./reel-cycle";
import { RowReel } from "./row-reel";
import { useReelCycle } from "./use-reel-cycle";
import { useRowMotion } from "./use-row-motion";
import { WorkLink } from "./work-link";

/**
 * One Project list row, showing its Reel while open or closing, and loading
 * the Reel's images ahead when the row may open next.
 *
 * @param props.row - The row.
 * @param props.isOpen - Whether this is the open row.
 * @param props.showReel - Whether to render the Reel, open or closing.
 * @param props.preload - Whether to load the Reel's images ahead of opening.
 * @param props.wrapperRef - Ref for the Reel's wrapper, whose height moves.
 * @param props.onEnter - Called with the row's key and how it was reached when the pointer moves over it or it is focused.
 * @returns The list item.
 */
function ProjectListRow({
  row,
  isOpen,
  showReel,
  preload,
  wrapperRef,
  onEnter,
}: {
  row: ProjectRow;
  isOpen: boolean;
  showReel: boolean;
  preload: boolean;
  wrapperRef: Ref<HTMLDivElement>;
  onEnter: (key: string, by: ReelCycleInput) => void;
}) {
  if (preload) preloadReel(row.frames);

  return (
    <li
      data-open={isOpen}
      className="border-b border-grey-light first:border-t"
    >
      <WorkLink
        slug={row.slug}
        title={row.title}
        year={row.year}
        disciplines={row.disciplineLabel}
        onHover={() => onEnter(row.key, "pointer")}
        onFocus={() => onEnter(row.key, "focus")}
      >
        {showReel ? (
          <RowReel wrapperRef={wrapperRef} frames={row.frames} />
        ) : null}
      </WorkLink>
    </li>
  );
}

/**
 * The Project list: every Project as a row linking to its Work page. One row
 * at a time is open, showing its Reel, and the open row moves on by itself;
 * deliberately hovering or focusing a row opens it. The closing and opening
 * rows move together, so the list's height doesn't wobble.
 *
 * @param props.rows - The rows to show, in order.
 * @param props.index - Where the Index is in its open and close motion.
 * @returns The list.
 */
export function ProjectList({
  rows,
  index,
}: {
  rows: ProjectRow[];
  index: IndexMotion;
}) {
  const { open, preload, enter, leave, listRef } = useReelCycle(rows, index);
  const { wrapperRef, rendered } = useRowMotion(open);

  /**
   * Counts focus leaving the list, not moving between its rows, as leaving.
   *
   * @param event - The blur event from the list or one of its rows.
   */
  const handleBlur = (event: FocusEvent<HTMLUListElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) leave("focus");
  };

  return (
    <ul
      ref={listRef}
      aria-label="Projects"
      className="flex flex-col"
      onPointerLeave={() => leave("pointer")}
      onBlur={handleBlur}
    >
      {rows.map((row) => (
        <ProjectListRow
          key={row.key}
          row={row}
          isOpen={row.key === open}
          showReel={rendered(row.key)}
          preload={preload.includes(row.key)}
          wrapperRef={wrapperRef(row.key)}
          onEnter={enter}
        />
      ))}
    </ul>
  );
}
