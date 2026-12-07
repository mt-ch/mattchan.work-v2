// React and Next.js
import type { Metadata } from "next";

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

/**
 * The Landing page at `/`: the Queue, a diagonal fan of cards from Playground
 * pieces.
 *
 * @returns The Landing page.
 */
export default async function HomePage() {
  const [about, docs, projects] = await Promise.all([
    getAbout(),
    getPlaygroundPieces(),
    getProjects(),
  ]);

  // Each piece is cropped to its own orientation, which the Queue honours
  const pieces = toPlaygroundPieces(docs, CARD_IMAGE_HEIGHT);
  const name = about?.siteName ?? about?.name;

  return (
    <main className="flex min-h-screen grid-rows-2 flex-col justify-between p-sm lg:grid lg:grid-cols-12 lg:gap-sm lg:p-xs">
      <IndexLanding
        about={about}
        view={toIndexView({ about, projects })}
        pieces={pieces}
        heading={name ? `${name}: selected work` : "Selected work"}
      />
    </main>
  );
}
