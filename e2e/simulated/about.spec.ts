import { expect, test } from "@playwright/test";
import { about, simulateApi } from "./api";

test("shows the content in order", async ({ page }) => {
  await simulateApi(page);
  await page.goto("/about");

  const content = page.locator("[data-page-content]");
  await expect(content.getByRole("heading")).toHaveText([
    "About Us",
    "The Portal includes",
    "Why E-commerce in the Pacific",
    "Our vision",
    "The Pacific E-commerce Initiative",
    "Our Priority Areas and Strategic Outputs",
    "Our Location",
    "Enquiries",
    "Funded By",
    "Managed By",
  ]);
  await expect(content.getByRole("link", { name: "Programs" }).first()).toHaveAttribute("href", "https://pacificecommerce.org/programs/");
  await expect(content.locator("img")).toHaveCount(3);
});

test("has the SEO tags once", async ({ page }) => {
  await simulateApi(page);
  await page.goto("/about");

  await expect(page).toHaveTitle(about.seo_title);
  const tags = {
    'link[rel="canonical"]': ["href", "https://pacificecommerce.org/about/"],
    'meta[name="description"]': ["content", about.seo_description],
    'meta[property="og:title"]': ["content", about.seo_title],
    'meta[property="og:url"]': ["content", "https://pacificecommerce.org/about/"],
    'meta[property="og:image"]': ["content", `/storage/${about.og_image}`],
  };
  for (const [selector, [attribute, value]] of Object.entries(tags)) {
    await expect(page.locator(selector)).toHaveCount(1);
    await expect(page.locator(selector)).toHaveAttribute(attribute, value);
  }
});

test("enlarges the image", async ({ page }) => {
  await simulateApi(page);
  await page.goto("/about");

  await page.getByRole("button", { name: "Enlarge image" }).click();
  await expect(page.getByRole("dialog").locator("img")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("shows a message when the page is not published", async ({ page }) => {
  await simulateApi(page, { published: false });
  await page.goto("/about");

  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

for (const width of [1440, 768, 375]) {
  test(`has no horizontal scroll at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await simulateApi(page);
    await page.goto("/about");
    await expect(page.locator("[data-page-content] img").last()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}
