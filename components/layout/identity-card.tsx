// React and Next.js
import type { Ref } from "react";

/**
 * The card's "Expand" button, stretched over the whole card so any click on
 * it expands.
 *
 * @param props.onExpand - Called on click.
 * @param props.expandRef - Ref to the button.
 * @returns The button.
 */
function ExpandButton({
  onExpand,
  expandRef,
}: {
  onExpand: () => void;
  expandRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <button
      ref={expandRef}
      type="button"
      onClick={onExpand}
      className="type-mono-caption pointer-events-auto text-surface underline after:absolute after:inset-0 after:content-['']"
    >
      Expand
    </button>
  );
}

/**
 * Card naming the site owner, with their headline and contact email. When
 * given `onExpand`, the whole card is an "Expand" button; the email link stays
 * clickable on top of it.
 *
 * @param props.name - The owner's name.
 * @param props.headline - One or two lines describing what they do.
 * @param props.email - Contact address, shown as a mailto link; the row is hidden when empty.
 * @param props.onExpand - Called when the card is clicked; without it the card is static.
 * @param props.expandRef - Ref to the Expand button, so focus can return to it.
 * @returns The identity card.
 */
export function IdentityCard({
  name,
  headline,
  email,
  onExpand,
  expandRef,
}: {
  name: string;
  headline: string;
  email: string;
  onExpand?: () => void;
  expandRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <section className="relative flex flex-col overflow-hidden rounded-sm bg-foreground">
      <div className="flex items-start justify-between gap-xs p-xs">
        <div className="flex flex-col">
          <h1 className="type-mono-caption text-surface">{name}</h1>
          <p className="type-mono-caption whitespace-pre-line text-muted">
            {headline}
          </p>
        </div>
        {onExpand ? (
          <ExpandButton onExpand={onExpand} expandRef={expandRef} />
        ) : null}
      </div>
      {email ? (
        <div className="flex flex-col border-t border-muted/30 p-xs">
          <p className="type-mono-caption text-surface">Collaborations</p>
          <a
            href={`mailto:${email}`}
            className="type-mono-caption pointer-events-auto relative z-10 self-start text-surface underline"
          >
            {email}
          </a>
        </div>
      ) : null}
    </section>
  );
}
