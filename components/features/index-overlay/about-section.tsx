// React and Next.js
import type { ReactNode } from "react";

// Third-party libraries
import { PortableText, type PortableTextComponents } from "next-sanity";

// Local modules
import type { AboutBio } from "./index-view";
import { LabelledSection } from "./labelled-section";

/**
 * A link written in the bio, in red and underlined. Web links open in a new
 * tab so the Index stays put; `mailto:` links open the mail app as usual.
 *
 * @param props.value - The link annotation, holding its `href`.
 * @param props.children - The linked text.
 * @returns The link.
 */
function BioLink({
  value,
  children,
}: {
  value?: { href?: string };
  children: ReactNode;
}) {
  const href = value?.href;
  const external = href?.startsWith("http");

  return (
    <a
      href={href}
      className="text-brand underline underline-offset-2"
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
    </a>
  );
}

/** How the bio's Portable Text renders: paragraphs spaced, links red. */
const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p>{children}</p>,
  },
  marks: {
    link: BioLink,
  },
};

/**
 * The expanded Identity card's About section: the About bio, written with its
 * links in Sanity, under an "About" label. Hidden when there's no bio.
 *
 * @param props.bio - The About bio, or null when unset.
 * @returns The section, or nothing without a bio.
 */
export function AboutSection({ bio }: { bio: AboutBio | null }) {
  if (!bio) return null;

  return (
    <LabelledSection
      label="About"
      className="flex flex-col gap-md border-t border-grey-light p-xs"
    >
      <div className="type-mono-caption flex flex-col gap-xs text-surface">
        <PortableText value={bio} components={components} />
      </div>
    </LabelledSection>
  );
}
