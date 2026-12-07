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

  it("links BACK to the Landing", () => {
    render(<WorkSidebar project={project} />);

    expect(screen.getByRole("link", { name: "BACK" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("joins disciplines with a plus", () => {
    render(
      <WorkSidebar
        project={{ ...project, discipline: ["Design", "Development"] }}
      />,
    );

    expect(screen.getByText("Design + Development")).toBeInTheDocument();
  });

  it("shows the UTC year of the completion date", () => {
    render(
      <WorkSidebar project={{ ...project, dateCompleted: "2024-06-01" }} />,
    );

    expect(screen.getByText("YEAR")).toBeInTheDocument();
    expect(screen.getByText("2024")).toBeInTheDocument();
  });

  it("hides YEAR when there is no completion date", () => {
    render(<WorkSidebar project={project} />);

    expect(screen.queryByText("YEAR")).not.toBeInTheDocument();
  });

  it("lists every discipline as its own deliverable", () => {
    render(
      <WorkSidebar
        project={{ ...project, discipline: ["Design", "Development"] }}
      />,
    );

    expect(screen.getByText("DELIVERABLES")).toBeInTheDocument();
    expect(screen.getByText("Design")).toBeInTheDocument();
    expect(screen.getByText("Development")).toBeInTheDocument();
    expect(screen.getAllByText("Design + Development")).toHaveLength(1);
  });
});
