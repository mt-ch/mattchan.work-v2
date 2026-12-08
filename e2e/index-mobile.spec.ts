// Third-party libraries
import { expect, test } from "@playwright/test";

// Local modules
import { identityCard, openIndex, workFullyShown } from "./index-helpers";

test.use({ viewport: { width: 390, height: 844 } });

test("on mobile the card fills the screen, with Work below it", async ({
  page,
}) => {
  await page.goto("/");
  const index = await openIndex(page);
  await expect.poll(() => workFullyShown(page)).toBe(true);

  // The Index covers the whole viewport
  expect(await index.boundingBox()).toEqual({
    x: 0,
    y: 0,
    width: 390,
    height: 844,
  });

  // The card fills the screen, less the sheet's padding, and Work follows
  const card = await identityCard(page).boundingBox();
  const work = await index.getByRole("region", { name: "Work" }).boundingBox();
  if (!card || !work) throw new Error("Card or Work not laid out");

  expect(card.height).toBeGreaterThan(844 - 48);
  expect(card.width).toBeGreaterThan(390 - 48);
  expect(card.y + card.height).toBeLessThanOrEqual(work.y);
});

test("on mobile the sheet's scroll never anchors to rows changing height", async ({
  page,
}) => {
  await page.goto("/");
  const index = await openIndex(page);

  await expect(index).toHaveCSS("overflow-y", "auto");
  await expect(index).toHaveCSS("overflow-anchor", "none");
});

test("on mobile the open Index is an opaque sheet over the Landing", async ({
  page,
}) => {
  await page.goto("/");
  const index = await openIndex(page);

  // Fully opaque, so the Landing never shows between the card and Work
  const alpha = await index.evaluate((el) => {
    const probe = document.createElement("canvas").getContext("2d");
    if (!probe) return 0;
    probe.fillStyle = getComputedStyle(el).backgroundColor;
    probe.fillRect(0, 0, 1, 1);
    return probe.getImageData(0, 0, 1, 1).data[3];
  });
  expect(alpha).toBe(255);
});

test("on mobile About shows in the card, above Work", async ({ page }) => {
  await page.goto("/");
  const index = await openIndex(page);
  const about = index.getByRole("region", { name: "About" });
  test.skip((await about.count()) === 0, "Needs an About bio in Sanity");

  await expect(about).toBeVisible();
  const aboutBox = await about.boundingBox();
  const list = await index.getByRole("region", { name: "Work" }).boundingBox();
  if (!aboutBox || !list) throw new Error("About or Work not laid out");

  expect(aboutBox.y + aboutBox.height).toBeLessThanOrEqual(list.y);
});

test("on mobile Close closes the Index", async ({ page }) => {
  await page.goto("/");
  const index = await openIndex(page);

  await index.getByRole("button", { name: "Close" }).click();

  await expect(index).toBeHidden();
  await expect(page).not.toHaveURL(/\?index/);
});
