// Third-party libraries
import { expect, test } from "@playwright/test";

// Local modules
import {
  cardToggle,
  identityCard,
  openIndex,
  workFullyShown,
} from "./index-helpers";

test("clicking the Identity card opens the Index and adds ?index", async ({
  page,
}) => {
  await page.goto("/");
  await openIndex(page);

  await expect(page).toHaveURL(/\?index$/);
});

test("the Identity card is the same element before and after opening", async ({
  page,
}) => {
  await page.goto("/");
  const before = await identityCard(page).elementHandle();

  const index = await openIndex(page);
  const after = await index
    .getByRole("button", { name: "Close" })
    .locator("xpath=ancestor::section[1]")
    .elementHandle();

  expect(await page.evaluate(([a, b]) => a === b, [before, after])).toBe(true);
});

test("expanded, the card keeps its place, width and everything it showed", async ({
  page,
}) => {
  await page.goto("/");
  const card = identityCard(page);
  const collapsed = await card.boundingBox();
  const shown = (await card.innerText()).replace(/expand/i, "").trim();

  await openIndex(page);
  await expect.poll(() => workFullyShown(page)).toBe(true);

  const expanded = await card.boundingBox();
  if (!collapsed || !expanded) throw new Error("Card not laid out");
  expect(expanded.x).toBeCloseTo(collapsed.x, 0);
  expect(expanded.y).toBeCloseTo(collapsed.y, 0);
  expect(expanded.width).toBeCloseTo(collapsed.width, 0);
  expect(expanded.height).toBeGreaterThan(collapsed.height);

  // Name, headline, availability and email all stay, in the same order
  const text = (await card.innerText()).replace(/close/i, "").trim();
  expect(text.startsWith(shown)).toBe(true);
});

test("the toggle reads Expand then Close, and keeps focus", async ({
  page,
}) => {
  await page.goto("/");
  const toggle = cardToggle(page);
  await expect(toggle).toHaveText("Expand");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");

  await toggle.click();

  await expect(toggle).toHaveText("Close");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(toggle).toBeFocused();

  await toggle.click();

  await expect(page.getByRole("dialog", { name: "Index" })).toBeHidden();
  await expect(page).not.toHaveURL(/\?index/);
  await expect(toggle).toHaveText("Expand");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
});

test("the rest of the Landing is inert while the Index is open", async ({
  page,
}) => {
  await page.goto("/");
  const queue = page.getByRole("heading", { name: /selected work/i });
  const isInert = () => queue.evaluate((el) => el.closest("[inert]") !== null);
  expect(await isInert()).toBe(false);

  const index = await openIndex(page);
  expect(await isInert()).toBe(true);

  await page.keyboard.press("Escape");
  await expect(index).toBeHidden();
  expect(await isInert()).toBe(false);
});

test("Esc closes the Index and focus stays on the toggle", async ({ page }) => {
  await page.goto("/");
  const index = await openIndex(page);

  await page.keyboard.press("Escape");

  await expect(index).toBeHidden();
  await expect(page).not.toHaveURL(/\?index/);
  await expect(page.getByRole("button", { name: "Expand" })).toBeFocused();
});

test("the back button closes the Index", async ({ page }) => {
  await page.goto("/");
  const index = await openIndex(page);

  await page.goBack();

  await expect(index).toBeHidden();
  await expect(page).not.toHaveURL(/\?index/);
});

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

  // The card fills the column, so New ends where the Work panel does
  expect(
    Math.abs(newBox.y + newBox.height - (work.y + work.height)),
  ).toBeLessThan(2);
});
