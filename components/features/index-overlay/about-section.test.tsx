// Third-party libraries
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

// Local modules
import { AboutSection } from "./about-section";
import type { AboutBio } from "./index-view";

/** A bio paragraph linking LinkedIn and an email address, as written in Sanity. */
const bio: AboutBio = [
  {
    _type: "block",
    _key: "b1",
    style: "normal",
    markDefs: [
      {
        _type: "link",
        _key: "li",
        href: "https://www.linkedin.com/in/mattchan",
      },
      { _type: "link", _key: "em", href: "mailto:hello@mattchan.work" },
    ],
    children: [
      { _type: "span", _key: "s1", text: "Find me on ", marks: [] },
      { _type: "span", _key: "s2", text: "LinkedIn", marks: ["li"] },
      { _type: "span", _key: "s3", text: " or ", marks: [] },
      { _type: "span", _key: "s4", text: "email", marks: ["em"] },
      { _type: "span", _key: "s5", text: " me.", marks: [] },
    ],
  },
];

describe("AboutSection", () => {
  it("shows the bio under an About heading", () => {
    render(<AboutSection bio={bio} />);

    const about = screen.getByRole("region", { name: "About" });
    expect(about).toHaveTextContent("Find me on LinkedIn or email me.");
  });

  it("renders the bio's links as working links, mailto included", () => {
    render(<AboutSection bio={bio} />);

    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/mattchan",
    );
    expect(screen.getByRole("link", { name: "email" })).toHaveAttribute(
      "href",
      "mailto:hello@mattchan.work",
    );
  });

  it("is hidden when there is no bio", () => {
    render(<AboutSection bio={null} />);

    expect(screen.queryByRole("region", { name: "About" })).toBeNull();
  });
});
