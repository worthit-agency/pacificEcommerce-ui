import { expect, test, type Page } from "@playwright/test";

async function openEditor(page: Page) {
  await page.goto("/login");
  await page.locator("#email").fill("e2e@example.com");
  await page.locator("#password").fill("only-for-e2e-tests");
  await page.locator("button[type=submit]").click();
  await page.waitForURL("**/app**");
  await page.goto("/app/content/pages");
  await page.getByRole("row", { name: "About" }).getByRole("link", { name: "Open" }).click();
  await expect(page.getByRole("button", { name: "Save" })).toBeVisible();
}

async function save(page: Page) {
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Page saved")).toBeVisible();
}

test("an edited text appears on the public page", async ({ page, browser }) => {
  await openEditor(page);
  await page.getByRole("group", { name: "Header banner" }).getByLabel("Title", { exact: true }).fill("Edited in a test");
  await save(page);

  const visitor = await browser.newPage();
  await visitor.goto("/about");
  await expect(visitor.getByRole("heading", { level: 1, name: "Edited in a test" })).toBeVisible();
});

test("visitors cannot see a page set to draft until it is published again", async ({ page, browser }) => {
  const visitor = await browser.newPage();
  await openEditor(page);

  await page.getByLabel("Status").selectOption("draft");
  await save(page);
  await visitor.goto("/about");
  await expect(visitor.getByRole("heading", { name: "Page not found" })).toBeVisible();

  await page.getByLabel("Status").selectOption("published");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(async () => {
    await visitor.reload();
    await expect(visitor.locator("[data-page-content]")).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 15_000 });
});
