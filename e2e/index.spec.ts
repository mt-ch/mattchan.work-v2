// Third-party libraries
import { expect, test, type Locator } from "@playwright/test";

// Local modules
import { openIndex } from "./index-helpers";

/**
 * Reads an element's accessible name from the accessibility tree.
 *
 * @param locator - The element, which must have a name.
 * @returns Its accessible name.
 */
async function accessibleName(locator: Locator) {
  const snapshot = await locator.ariaSnapshot();
  const name = snapshot.match(/^- \w+ "(.+?)"/)?.[1];
  if (!name) throw new Error(`No accessible name in ${snapshot}`);

  return name;
}

/**
 * Escapes text for use inside a regular expression.
 *
 * @param text - The literal text.
 * @returns The text with regex syntax escaped.
 */
function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

test("clicking the Identity card opens the Index and adds ?index", async ({
  page,
}) => {
  await page.goto("/");
  await openIndex(page);

  await expect(page).toHaveURL(/\?index$/);
});

test("Esc closes the Index and focus goes back to the card", async ({
  page,
}) => {
  await page.goto("/");
  const index = await openIndex(page);

  await page.keyboard.press("Escape");

  await expect(index).toBeHidden();
  await expect(page).not.toHaveURL(/\?index/);
  await expect(page.getByRole("button", { name: "Expand" })).toBeFocused();
});

test("Minimize closes the Index", async ({ page }) => {
  await page.goto("/");
  const index = await openIndex(page);

  await index.getByRole("button", { name: "Minimize" }).click();

  await expect(index).toBeHidden();
  await expect(page).not.toHaveURL(/\?index/);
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

test("hovering or focusing a Project list row shows it in the Preview", async ({
  page,
}) => {
  await page.goto("/?index");
  const index = page.getByRole("dialog", { name: "Index" });
  const preview = index.getByRole("region", { name: "Preview" });
  const rows = index.getByRole("list", { name: "Projects" }).getByRole("link");
  await expect(index).toBeVisible();
  test.skip((await rows.count()) === 0, "Needs Projects in Sanity");

  // Hover swaps the bio for the Project, named by its title, which the row's
  // link name starts with; leaving the list brings the bio back
  const first = rows.first();
  await first.hover();
  const title = await accessibleName(preview.getByRole("article"));
  await expect(first).toHaveAccessibleName(
    new RegExp(`^${escapeRegExp(title)}`),
  );

  await index.getByRole("button", { name: "Minimize" }).hover();
  await expect(preview.getByRole("article")).toBeHidden();

  // Focus does the same for keyboard users
  await first.focus();
  await expect(preview.getByRole("article", { name: title })).toBeVisible();
});

test("the Preview is back at the bio when the Index reopens", async ({
  page,
}) => {
  await page.goto("/");
  const index = await openIndex(page);
  const preview = index.getByRole("region", { name: "Preview" });
  const rows = index.getByRole("list", { name: "Projects" }).getByRole("link");
  test.skip((await rows.count()) === 0, "Needs Projects in Sanity");

  // Close with the pointer still on a row, so the list never sees it leave
  await rows.first().hover();
  await expect(preview.getByRole("article")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(index).toBeHidden();

  await openIndex(page);

  await expect(preview.getByRole("article")).toBeHidden();
});

test("a discipline filters the Project list and clicking it again clears it", async ({
  page,
}) => {
  await page.goto("/?index");
  const index = page.getByRole("dialog", { name: "Index" });
  const filters = index
    .getByRole("list", { name: "Disciplines" })
    .getByRole("button");
  const rows = index.getByRole("list", { name: "Projects" }).getByRole("link");
  await expect(index).toBeVisible();
  test.skip((await filters.count()) === 0, "Needs Projects in Sanity");

  const total = await rows.count();
  const discipline = filters.first();
  const name = (await discipline.textContent()) ?? "";
  await discipline.click();

  await expect(discipline).toHaveAttribute("aria-pressed", "true");
  for (const row of await rows.all()) await expect(row).toContainText(name);

  await discipline.click();

  await expect(discipline).toHaveAttribute("aria-pressed", "false");
  await expect(rows).toHaveCount(total);
});

test.describe("on a mobile viewport", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the Index is a full-screen sheet: card, then the Project list", async ({
    page,
  }) => {
    await page.goto("/");
    const index = await openIndex(page);

    // The sheet covers the whole viewport
    expect(await index.boundingBox()).toEqual({
      x: 0,
      y: 0,
      width: 390,
      height: 844,
    });

    // The card spans the sheet's width and sits above the Project list
    const minimize = await index
      .getByRole("button", { name: "Minimize" })
      .boundingBox();
    const list = await index
      .getByRole("region", { name: "Project list" })
      .boundingBox();
    if (!minimize || !list)
      throw new Error("Card or Project list not laid out");

    expect(minimize.y + minimize.height).toBeLessThanOrEqual(list.y);
    expect(minimize.x + minimize.width).toBeGreaterThan(
      list.x + list.width - 40,
    );
  });

  test("the Index has no Preview", async ({ page }) => {
    await page.goto("/");
    const index = await openIndex(page);

    await expect(index.getByRole("region", { name: "Preview" })).toBeHidden();
  });

  test("Minimize closes the Index", async ({ page }) => {
    await page.goto("/");
    const index = await openIndex(page);

    await index.getByRole("button", { name: "Minimize" }).click();

    await expect(index).toBeHidden();
    await expect(page).not.toHaveURL(/\?index/);
  });
});
