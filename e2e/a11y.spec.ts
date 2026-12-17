import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

const pages = [
  "/",
  "/about/",
  "/services/",
  "/search-engine-optimization-seo/",
  "/answer-engine-optimization-aeo/",
  "/case-study/",
  "/blog/",
  "/contact/",
  "/free-seo-audit/",
  "/privacy-policy/",
  "/cookie-policy/",
  "/terms/",
  "/admin/login/",
  "/this-page-does-not-exist/",
];

// WCAG 2.1 A and AA. Serious and critical problems fail the build; the rest are listed in the report.
for (const path of pages) {
  test(`${path} has no serious accessibility violations`, async ({ page }, info) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();

    const summary = (list: typeof violations) =>
      list.map((v) => `${v.id} (${v.impact}): ${v.help} [${v.nodes.length}x] e.g. ${v.nodes[0]?.target.join(" ")}`);
    const blocking = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    const minor = violations.filter((v) => !blocking.includes(v));
    if (minor.length) info.annotations.push({ type: "minor-a11y", description: summary(minor).join("\n") });

    expect(summary(blocking)).toEqual([]);
  });
}

test("the home page works with the keyboard from the first Tab", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const first = page.locator(":focus");
  await expect(first).toHaveText(/skip/i);
  await expect(first).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#/);
});
