import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { simulateApi, signIn } from "./api";

/**
 * Problems of shared components that existed before these tests. Remove each one from here when it is fixed:
 * the test also fails if a known problem is gone.
 */
const KNOWN_PROBLEMS = {
  publicHeader: ["button-name"], // PublicNavbar: the button of the mobile menu has no name
};

/** Fails with critical and serious WCAG 2.1 AA problems that are not in the list of known ones. */
async function checkAccessibility(page: Page, { area, known = [] }: { area?: string; known?: string[] } = {}) {
  const builder = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]);
  const { violations } = await (area ? builder.include(area) : builder).analyze();

  const problems = violations
    .filter(({ impact }) => impact === "critical" || impact === "serious")
    .flatMap(({ id, nodes }) => nodes.map(({ target, failureSummary }) => ({ rule: id, detail: `${id}: ${target} ${failureSummary}` })));

  expect(problems.map(({ rule }) => rule).sort(), problems.map(({ detail }) => detail).join("\n")).toEqual(known);
}

test("the About page is accessible", async ({ page }) => {
  await simulateApi(page);
  await page.goto("/about");
  await expect(page.locator("[data-page-content]")).toBeVisible();

  await checkAccessibility(page, { known: KNOWN_PROBLEMS.publicHeader });
});

test("the enlarged image is accessible", async ({ page }) => {
  await simulateApi(page);
  await page.goto("/about");
  await page.getByRole("button", { name: "Enlarge image" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();

  await checkAccessibility(page, { area: '[role="dialog"]' });
});

test("the page editor is accessible", async ({ page }) => {
  await signIn(page, ["pages:read", "pages:write"]);
  await simulateApi(page);
  await page.goto("/app/content/pages/1");
  const save = page.getByRole("button", { name: "Save" });
  await expect(save).toBeVisible();
  // The panel appears gradually, and half-transparent texts have less contrast
  await expect.poll(() => save.evaluate((element) => {
    let opacity = 1;
    for (let node: Element | null = element; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity);
    return opacity;
  })).toBe(1);

  await checkAccessibility(page);
});

test("the user menu opens with the keyboard", async ({ page }) => {
  await signIn(page, ["pages:read", "pages:write"]);
  await simulateApi(page);
  await page.goto("/app/content/pages/1");

  await page.getByRole("button", { name: /^User menu/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Profile" })).toBeVisible();
});
