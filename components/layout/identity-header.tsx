// React and Next.js
import type { ReactNode } from "react";

/**
 * The top row of the Identity card, collapsed or expanded: the owner's name
 * over their headline, with the card's action beside them.
 *
 * @param props.name - The owner's name.
 * @param props.headline - One or two lines describing what they do.
 * @param props.as - The name's heading level: h1 on the Landing, h2 inside the Index.
 * @param props.children - The card's action, such as Expand or Minimize.
 * @returns The header row.
 */
export function IdentityHeader({
  name,
  headline,
  as: Heading,
  children,
}: {
  name: string;
  headline: string;
  as: "h1" | "h2";
  children?: ReactNode;
}) {
  return (
    <div className="flex h-12 items-start justify-between gap-xs p-xs">
      <div className="flex flex-col">
        <Heading className="type-mono-caption text-surface">{name}</Heading>
        <p className="type-mono-caption whitespace-pre-line text-muted">
          {headline}
        </p>
      </div>
      {children}
    </div>
  );
}
