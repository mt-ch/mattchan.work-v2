// React and Next.js
import type { Metadata } from "next";
import { Suspense } from "react";

// Third-party libraries
import type { Image } from "sanity";

// Shared modules
import { IndexLanding } from "@/components/features/index-overlay/index-landing";
import { toIndexView } from "@/components/features/index-overlay/index-view";
import { toPlaygroundPieces } from "@/components/features/queue/queue-data";
import { getAbout, getPlaygroundPieces, getProjects } from "@/lib/sanity";
import { buildMetadata } from "@/lib/seo/buildMetadata";
import { resolveSeo, type SeoObject } from "@/lib/seo/resolveSeo";

/** Height in px the card images are cropped to; next/image trims it per device. */
const CARD_IMAGE_HEIGHT = 1200;

/**
 * Builds the Landing page metadata from the About singleton.
 *
 * @returns Next metadata with the title, description and OG image resolved.
 */
export async function generateMetadata(): Promise<Metadata> {
  const about = await getAbout();
  const seo = resolveSeo(
    {
      title: about?.siteName ?? about?.name,
      seo: about?.seo as SeoObject | null,
    },
    {
      siteName: about?.siteName ?? about?.name,
      defaultMetaDescription: about?.defaultMetaDescription,
      defaultOgImage: about?.defaultOgImage as Image | null | undefined,
    },
  );

  return buildMetadata(seo, "/");
}

/** The Landing's search parameters; `?index` opens the Index. */
type LandingSearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

/**
 * The Landing's contents, rendered per request so a request for `/?index`
 * lands with the Index already open rather than animating it open.
 *
 * @param props.searchParams - The request's search parameters.
 * @returns The Landing contents.
 */
async function Landing({
  searchParams,
}: {
  searchParams: LandingSearchParams;
}) {
  const [about, docs, projects, params] = await Promise.all([
    getAbout(),
    getPlaygroundPieces(),
    getProjects(),
    searchParams,
  ]);

  // Each piece is cropped to its own orientation, which the Queue honours
  const pieces = toPlaygroundPieces(docs, CARD_IMAGE_HEIGHT);
  const name = about?.siteName ?? about?.name;

  return (
    <IndexLanding
      about={about}
      view={toIndexView({ about, projects, pieces: docs })}
      pieces={pieces}
      heading={name ? `${name}: selected work` : "Selected work"}
      initialOpen={params.index !== undefined}
    />
  );
}

/**
 * The Landing page at `/`: the Queue, a diagonal fan of cards from Playground
 * pieces, and the Index the Identity card expands into.
 *
 * @param props.searchParams - The request's search parameters.
 * @returns The Landing page.
 */
export default function HomePage({
  searchParams,
}: {
  searchParams: LandingSearchParams;
}) {
  return (
    <main className="flex min-h-screen grid-rows-2 flex-col justify-between p-sm lg:grid lg:grid-cols-12 lg:gap-sm lg:p-xs">
      {/* Reading the URL makes the contents dynamic; the shell stays static */}
      <Suspense>
        <Landing searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
