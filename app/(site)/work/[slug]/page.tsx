// React and Next.js
import type { Metadata } from "next";
import { notFound } from "next/navigation";

// Third-party libraries
import type { Image } from "sanity";

// Shared modules
import { NextUpCard } from "@/components/features/work/next-up-card";
import { StoryRows } from "@/components/features/work/story-rows";
import { WorkSidebar } from "@/components/features/work/work-sidebar";
import {
  getAbout,
  getProject,
  getProjects,
  getProjectSlugs,
} from "@/lib/sanity";
import { buildMetadata } from "@/lib/seo/buildMetadata";
import { resolveSeo, type SeoObject } from "@/lib/seo/resolveSeo";

type Project = NonNullable<Awaited<ReturnType<typeof getProject>>>;
type NextProject = Awaited<ReturnType<typeof getProjects>>[number];

/**
 * Lists every Project slug so Work pages are prerendered.
 *
 * @returns One `{ slug }` params object per Project.
 */
export async function generateStaticParams() {
  const slugs = await getProjectSlugs();

  // Cache Components requires at least one path so the build can validate
  // the page. CI has no CMS, so use a dummy slug that 404s at render.
  if (slugs.length === 0) return [{ slug: "ci" }];

  return slugs.map((slug) => ({ slug }));
}

/**
 * Builds a Work page's metadata from its Project and the About defaults.
 *
 * @param props.params - Route params containing the Project slug.
 * @returns Next metadata, or an empty object when the Project doesn't exist.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [about, project] = await Promise.all([getAbout(), getProject(slug)]);
  if (!project) return {};

  const seo = resolveSeo(
    {
      title: project.title,
      summary: project.summary,
      coverImage: project.coverImage as Image | null,
      seo: project.seo as SeoObject | null,
    },
    {
      siteName: about?.siteName ?? about?.name,
      defaultMetaDescription: about?.defaultMetaDescription,
      defaultOgImage: about?.defaultOgImage as Image | null | undefined,
    },
  );

  return buildMetadata(seo, `/work/${slug}`);
}

/**
 * Picks the Project after the current one, wrapping from last to first.
 *
 * @param projects - Every Project, in display order.
 * @param current - The Project being shown.
 * @returns The next Project, or undefined when it is the only one.
 */
function pickNextProject(projects: NextProject[], current: Project) {
  if (projects.length <= 1) return undefined;

  const index = projects.findIndex((p) => p._id === current._id);

  return projects[(index + 1) % projects.length];
}

/**
 * A Project's Work page: sidebar with its details, beside the story rows.
 *
 * @param props.params - Route params containing the Project slug.
 * @returns The Work page, or a 404 when the Project doesn't exist.
 */
export default async function WorkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const projects = await getProjects();
  const nextProject = pickNextProject(projects, project);

  return (
    <div className="flex min-h-screen flex-col gap-sm p-sm lg:grid lg:grid-cols-12 lg:gap-sm lg:py-0">
      <WorkSidebar project={project} nextProject={nextProject} />
      <main className="flex h-full flex-col gap-sm lg:col-span-8 lg:flex-1">
        <div className="flex flex-col gap-sm rounded-md bg-surface p-sm lg:min-h-dvh">
          <StoryRows story={project.story} />
        </div>
        {nextProject ? (
          <div className="block lg:hidden">
            <NextUpCard project={nextProject} />
          </div>
        ) : null}
      </main>
    </div>
  );
}
