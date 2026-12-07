// Third-party libraries
import { expect, test, type Page } from "@playwright/test";

/**
 * Opens the Index from the Landing by clicking the Identity card.
 *
 * @param page - The Playwright page, already on the Landing.
 * @returns The Index dialog locator.
 */
async function openIndex(page: Page) {
  await page.getByRole("button", { name: "Expand" }).click();
  const index = page.getByRole("dialog", { name: "Index" });
  await expect(index).toBeVisible();

  return index;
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

test("loading /?index opens the Index", async ({ page }) => {
  await page.goto("/?index");

  await expect(page.getByRole("dialog", { name: "Index" })).toBeVisible();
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

  // Hover swaps the bio for the Project; leaving the list brings it back
  const first = rows.first();
  const title = (await first.locator("span").first().textContent()) ?? "";
  await first.hover();
  await expect(preview.getByRole("article", { name: title })).toBeVisible();

  await index.getByRole("button", { name: "Minimize" }).hover();
  await expect(preview.getByRole("article")).toBeHidden();

  // Focus does the same for keyboard users
  await first.focus();
  await expect(preview.getByRole("article", { name: title })).toBeVisible();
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

/**
 * Reads how opaque the Project list looks, counting every ancestor up to the
 * dialog, to tell whether the right panel has faded in.
 *
 * @param page - The Playwright page with the Index open.
 * @returns The Project list's effective opacity, from 0 to 1.
 */
async function projectListOpacity(page: Page) {
  return (
    page
      .getByRole("dialog", { name: "Index" })
      // Hidden too: a fully faded-out panel is also visibility: hidden
      .getByRole("region", { name: "Project list", includeHidden: true })
      .evaluate((el) => {
        let opacity = 1;
        for (let node: Element | null = el; node; node = node.parentElement) {
          opacity *= Number(getComputedStyle(node).opacity);
          if (node.tagName === "DIALOG") break;
        }
        return opacity;
      })
  );
}

test.describe("under reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the Index opens and closes instantly", async ({ page }) => {
    await page.goto("/");
    const index = await openIndex(page);

    expect(await projectListOpacity(page)).toBe(1);

    await index.getByRole("button", { name: "Minimize" }).click();
    await expect(index).toBeHidden({ timeout: 500 });
  });
});

test("going back then forward mid-close ends with the Index open", async ({
  page,
}) => {
  await page.goto("/");
  await openIndex(page);
  await expect.poll(() => projectListOpacity(page)).toBe(1);

  await page.goBack();
  await page.goForward();

  await expect(page.getByRole("dialog", { name: "Index" })).toBeVisible();
  await expect.poll(() => projectListOpacity(page)).toBe(1);
  await expect(page).toHaveURL(/\?index$/);
});

test("Esc mid-opening ends with the Index closed", async ({ page }) => {
  await page.goto("/");
  const index = await openIndex(page);
  expect(await projectListOpacity(page)).toBeLessThan(1);

  await page.keyboard.press("Escape");

  await expect(index).toBeHidden();
  await expect(page).not.toHaveURL(/\?index/);
  await expect(page.getByRole("button", { name: "Expand" })).toBeFocused();
});
