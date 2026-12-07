// React and Next.js
import Link from "next/link";

// Third-party libraries
import { PortableText } from "next-sanity";

// Shared modules
import { MediaFrame } from "@/components/ui/media-frame";
import { TileVideo } from "@/components/ui/tile-video";

// Local modules
import type { Bio, Cover, ProjectRow, RecentProject } from "./index-view";

/** `sizes` hint for the cover: the Preview is about 60% of the 8-column panel. */
const COVER_SIZES = "(min-width: 1024px) 40vw, 0px";

/**
 * A Project's cover image, or its muted looping video over the poster.
 *
 * @param props.cover - The cover to show.
 * @param props.alt - Alt text for the image.
 * @returns The framed cover.
 */
function PreviewCover({ cover, alt }: { cover: Cover; alt: string }) {
  if (cover.kind === "image") {
    return (
      <MediaFrame
        image={cover.image}
        alt={alt}
        ratio="wide"
        sizes={COVER_SIZES}
      />
    );
  }

  const video = <TileVideo src={cover.src} />;

  return cover.poster ? (
    <MediaFrame image={cover.poster} alt={alt} ratio="wide" sizes={COVER_SIZES}>
      {video}
    </MediaFrame>
  ) : (
    <div className="relative aspect-3/2 overflow-hidden rounded-md bg-muted/20">
      {video}
    </div>
  );
}

/**
 * The hovered or focused Project: its cover, summary and year.
 *
 * @param props.row - The Project list row being previewed.
 * @returns The Project preview.
 */
function ProjectPreview({ row }: { row: ProjectRow }) {
  const { cover, summary } = row.preview;

  return (
    <article aria-label={row.title} className="flex flex-col gap-xs">
      {cover ? <PreviewCover cover={cover} alt={row.title} /> : null}
      {summary ? (
        <p className="type-mono-caption text-foreground">{summary}</p>
      ) : null}
      <p className="type-mono-caption text-muted">{row.year}</p>
    </article>
  );
}

/**
 * The Recent strip: the latest completed Projects, each linking to its Work
 * page.
 *
 * @param props.recent - The Recent entries, newest first.
 * @returns The strip, or nothing when there are none.
 */
function Recent({ recent }: { recent: RecentProject[] }) {
  if (recent.length === 0) return null;

  return (
    <nav aria-label="Recent" className="flex flex-col gap-2xs">
      <h3 className="type-mono-caption text-muted">Recent</h3>
      <ul className="flex flex-col">
        {recent.map((entry) => (
          <li key={entry.key}>
            <Link
              href={`/work/${entry.slug}`}
              className="type-mono-caption flex gap-xs text-foreground hover:text-muted focus-visible:text-muted"
            >
              <span className="flex-1">{entry.title}</span>
              <span className="text-muted">{entry.year}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * The Preview: the About bio at rest, or the hovered or focused Project, with
 * the Recent strip pinned to its bottom. Desktop only; hidden below `lg`.
 *
 * @param props.bio - The About bio.
 * @param props.recent - The Recent entries, newest first.
 * @param props.active - The row being previewed, or null at rest.
 * @returns The Preview.
 */
export function Preview({
  bio,
  recent,
  active,
}: {
  bio: Bio;
  recent: RecentProject[];
  active: ProjectRow | null;
}) {
  return (
    <section
      aria-label="Preview"
      className="hidden min-h-0 flex-1 flex-col justify-between gap-sm overflow-y-auto p-xs lg:flex"
    >
      {active ? (
        <ProjectPreview row={active} />
      ) : (
        <div className="type-mono-caption flex flex-col gap-xs text-foreground">
          <PortableText value={bio} />
        </div>
      )}
      <Recent recent={recent} />
    </section>
  );
}
