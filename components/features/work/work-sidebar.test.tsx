// Third-party libraries
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: React.ReactNode;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

// Shared modules
import type { ProjectBySlugQueryResult } from "@/sanity.types";

// Local modules
import { WorkSidebar } from "./work-sidebar";

type Project = NonNullable<ProjectBySlugQueryResult>;

const project: Project = {
  _id: "p1",
  title: "Pertemps",
  slug: null,
  summary: null,
  discipline: null,
  dateCompleted: null,
  links: null,
  order: null,
  coverImage: null,
  story: null,
  seo: null,
};

describe("WorkSidebar", () => {
  it("shows the Project title", () => {
    render(<WorkSidebar project={project} />);

    expect(screen.getByText("Pertemps")).toBeInTheDocument();
  });
});
