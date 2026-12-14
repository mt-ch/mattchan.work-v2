// Third-party libraries
import { expect, test } from "@playwright/test";

// Shared modules
import { reelConfig } from "../components/features/index-overlay/config";

// Local modules
import {
  hoverAnotherOpenableRow,
  openIndex,
  projectRows,
} from "./index-helpers";

test("the first row with images is open, and hovering another opens it instead", async ({
  page,
}) => {
  await page.goto("/");
  const index = await openIndex(page);
  const { open } = projectRows(index);
  test.skip((await open.count()) === 0, "Needs a Project with story images");

  await expect(open).toHaveCount(1);
  await expect(open.locator("[data-reel]")).toBeVisible();
  const first = await open.textContent();

  const next = await hoverAnotherOpenableRow(index);
  test.skip(next === null, "Needs two Projects with story images");

  await expect(open).toHaveCount(1);
  await expect(open).not.toHaveText(first ?? "");
});

test("rows sliding under a resting pointer don't open or pause the cycle", async ({
  page,
}) => {
  // Find where the last row sits with the Index open, then close it
  await page.goto("/?index");
  const index = page.getByRole("dialog", { name: "Index" });
  await expect(index).toBeVisible();
  const { rows, open } = projectRows(index);
  test.skip((await open.count()) === 0, "Needs a Project with story images");
  const box = await rows.last().boundingBox();
  test.skip(
    (await hoverAnotherOpenableRow(index)) === null,
    "Needs two Projects with story images",
  );
  await page.keyboard.press("Escape");
  await expect(index).toBeHidden();

  // Rest the pointer there and reopen by keyboard, so the rows arrive under it
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.getByRole("button", { name: "Expand" }).focus();
  await page.keyboard.press("Enter");
  await expect(index).toBeVisible();
  const first = await open.textContent();

  // The open row moves on twice by itself as rows slide under the pointer
  const timeout = reelConfig.dwellMs * 2;
  await expect(open).not.toHaveText(first ?? "", { timeout });
  const second = await open.textContent();
  await expect(open).not.toHaveText(second ?? "", { timeout });
});

test("clicking a row's Reel goes to its Work page", async ({ page }) => {
  await page.goto("/?index");
  const index = page.getByRole("dialog", { name: "Index" });
  await expect(index).toBeVisible();
  const { open } = projectRows(index);
  test.skip((await open.count()) === 0, "Needs a Project with story images");

  const href = await open.getByRole("link").getAttribute("href");
  await open.locator("[data-reel]").click();

  await expect(page).toHaveURL(new RegExp(`${href}$`));
});

test("reopening the Index starts from the first row again", async ({
  page,
}) => {
  await page.goto("/");
  let index = await openIndex(page);
  const { open } = projectRows(index);
  test.skip((await open.count()) === 0, "Needs a Project with story images");
  const first = await open.textContent();
  test.skip(
    (await hoverAnotherOpenableRow(index)) === null,
    "Needs two Projects with story images",
  );

  await page.keyboard.press("Escape");
  await expect(index).toBeHidden();
  index = await openIndex(page);

  await expect(projectRows(index).open).toHaveText(first ?? "");
});

test("the open Reel scrolls by itself", async ({ page }) => {
  await page.goto("/?index");
  const index = page.getByRole("dialog", { name: "Index" });
  const { open } = projectRows(index);
  test.skip((await open.count()) === 0, "Needs a Project with story images");
  const reel = open.locator("[data-reel]");

  const start = await reel.evaluate((el) => el.scrollLeft);

  await expect.poll(() => reel.evaluate((el) => el.scrollLeft)).not.toBe(start);
});

test.describe("under reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("no row opens on its own over more than one dwell", async ({ page }) => {
    await page.goto("/");
    const index = await openIndex(page);
    const { open } = projectRows(index);
    test.skip((await open.count()) === 0, "Needs a Project with story images");
    const first = await open.textContent();

    // Keep the pointer off the list so nothing pauses or opens a row
    await page.mouse.move(0, 0);
    await page.waitForTimeout(reelConfig.dwellMs * 1.5);

    await expect(open).toHaveCount(1);
    await expect(open).toHaveText(first ?? "");
  });

  test("the open Reel stays still", async ({ page }) => {
    await page.goto("/?index");
    const index = page.getByRole("dialog", { name: "Index" });
    const { open } = projectRows(index);
    test.skip((await open.count()) === 0, "Needs a Project with story images");
    const reel = open.locator("[data-reel]");
    await expect(reel).toBeVisible();

    await page.waitForTimeout(500);

    expect(await reel.evaluate((el) => el.scrollLeft)).toBe(0);
  });
});
