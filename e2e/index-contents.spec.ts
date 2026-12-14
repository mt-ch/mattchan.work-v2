// Third-party libraries
import { expect, test } from "@playwright/test";

test("a Project list row goes to its Work page", async ({ page }) => {
  await page.goto("/?index");
  const rows = page
    .getByRole("dialog", { name: "Index" })
    .getByRole("list", { name: "Projects" })
    .getByRole("link");
  await expect(page.getByRole("dialog", { name: "Index" })).toBeVisible();
  test.skip((await rows.count()) === 0, "Needs Projects in Sanity");

  const href = await rows.first().getAttribute("href");
  await rows.first().click();

  await expect(page).toHaveURL(new RegExp(`${href}$`));
});

test("the Index holds the card and the Work list, with no Preview", async ({
  page,
}) => {
  await page.goto("/?index");
  const index = page.getByRole("dialog", { name: "Index" });
  await expect(index).toBeVisible();

  await expect(index.getByRole("region", { name: "Work" })).toBeVisible();
  await expect(index.getByRole("region", { name: "Preview" })).toHaveCount(0);
  await expect(index.getByRole("list", { name: "Disciplines" })).toHaveCount(0);
  await expect(index.getByRole("link", { name: /résumé|resume/i })).toHaveCount(
    0,
  );
});

test("the expanded card shows About with the bio's links", async ({ page }) => {
  await page.goto("/?index");
  const index = page.getByRole("dialog", { name: "Index" });
  await expect(index).toBeVisible();
  const about = index.getByRole("region", { name: "About" });
  test.skip((await about.count()) === 0, "Needs an About bio in Sanity");

  // About sits below the card header
  const close = await index
    .getByRole("button", { name: "Close" })
    .boundingBox();
  const aboutBox = await about.boundingBox();
  if (!close || !aboutBox) throw new Error("Card or About not laid out");
  expect(close.y + close.height).toBeLessThanOrEqual(aboutBox.y);

  // Every link written in the bio has a working href, red and underlined
  const links = about.getByRole("link");
  test.skip((await links.count()) === 0, "Needs links in the About bio");
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute("href", /^(https?:|mailto:)/);
    await expect(link).toHaveCSS("text-decoration-line", "underline");
    await expect(link).toHaveCSS("color", "rgb(255, 63, 11)");
  }
});

test("a Work row shows the year, then the title, then the disciplines", async ({
  page,
}) => {
  await page.goto("/?index");
  const index = page.getByRole("dialog", { name: "Index" });
  const rows = index.getByRole("list", { name: "Projects" }).getByRole("link");
  await expect(index).toBeVisible();
  test.skip((await rows.count()) === 0, "Needs Projects in Sanity");

  await expect(rows.first()).toHaveAccessibleName(/^(\d{4}|Ongoing) \S/);
});

test("the New piece links to its Project's Work page", async ({ page }) => {
  await page.goto("/?index");
  const index = page.getByRole("dialog", { name: "Index" });
  await expect(index).toBeVisible();
  const section = index.getByRole("region", { name: "New" });
  test.skip((await section.count()) === 0, "Needs Playground pieces in Sanity");

  const link = section.getByRole("link");
  await expect(link).toHaveAccessibleName(/^(\d{4}|Ongoing) \S/);
  await expect(link).toHaveAttribute("href", /^\/work\/[^/]+$/);

  const href = await link.getAttribute("href");
  await link.click();

  await expect(page).toHaveURL(new RegExp(`${href}$`));
});

test("the New piece sits at the foot of the expanded card", async ({
  page,
}) => {
  await page.goto("/?index");
  const index = page.getByRole("dialog", { name: "Index" });
  await expect(index).toBeVisible();
  const section = index.getByRole("region", { name: "New" });
  test.skip((await section.count()) === 0, "Needs Playground pieces in Sanity");

  const work = await index.getByRole("region", { name: "Work" }).boundingBox();
  const newBox = await section.boundingBox();
  if (!work || !newBox) throw new Error("New or Work not laid out");

  // The card fills the column, so New ends where the Project list does
  expect(
    Math.abs(newBox.y + newBox.height - (work.y + work.height)),
  ).toBeLessThan(2);
});
