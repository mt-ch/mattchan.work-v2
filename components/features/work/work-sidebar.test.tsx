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
import type {
  ProjectBySlugQueryResult,
  ProjectsQueryResult,
} from "@/sanity.types";

// Local modules
import { WorkSidebar } from "./work-sidebar";

type Project = NonNullable<ProjectBySlugQueryResult>;
type NextProject = ProjectsQueryResult[number];

const project: Project = {
  _id: "p1",
  title: "Pertemps",
  slug: null,
  summary: null,
  discipline: null,
  engagement: null,
  dateCompleted: null,
  links: null,
  order: null,
  coverImage: null,
  story: null,
  seo: null,
};

const nextProject: NextProject = {
  _id: "p2",
  _updatedAt: "2024-01-01T00:00:00Z",
  title: "Acme",
  slug: { _type: "slug", current: "acme" },
  summary: null,
  discipline: ["Branding", "Design"],
  dateCompleted: null,
  coverImage: null,
  coverVideoUrl: null,
  order: null,
  seo: null,
  story: null,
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

  it("hides TYPE when there is no Engagement", () => {
    render(<WorkSidebar project={project} />);

    expect(screen.queryByText("TYPE")).not.toBeInTheDocument();
  });

  it("hides ABOUT when there is no summary", () => {
    render(<WorkSidebar project={project} />);

    expect(screen.queryByText("ABOUT")).not.toBeInTheDocument();
  });

  it("shows ABOUT and the summary when the summary is set", () => {
    render(
      <WorkSidebar
        project={{ ...project, summary: "A short description of the Project." }}
      />,
    );

    expect(screen.getByText("ABOUT")).toBeInTheDocument();
    expect(
      screen.getByText("A short description of the Project."),
    ).toBeInTheDocument();
  });

  it("shows TYPE with the Engagement value", () => {
    render(<WorkSidebar project={{ ...project, engagement: "Client" }} />);

    expect(screen.getByText("TYPE")).toBeInTheDocument();
    expect(screen.getByText("Client")).toBeInTheDocument();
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

  it("does not show Next Up when there is no next Project", () => {
    render(<WorkSidebar project={project} />);

    expect(
      screen.queryByRole("link", { name: /NEXT UP \[SCROLL\]/ }),
    ).not.toBeInTheDocument();
  });

  it("links Next Up to the next Project's Work page", () => {
    render(<WorkSidebar project={project} nextProject={nextProject} />);

    expect(
      screen.getByRole("link", { name: /NEXT UP \[SCROLL\]/ }),
    ).toHaveAttribute("href", "/work/acme");
  });
});
