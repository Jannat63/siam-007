import { base as test, expect } from "./fixtures";

// The banner only exists when the site was built with NEXT_PUBLIC_GA_ID (CI uses G-E2ETEST01).
const analyticsBuild = !!process.env.E2E_EXPECT_ANALYTICS;

test.describe("cookie consent", () => {
  test.skip(!analyticsBuild, "site was built without a Google Analytics ID");

  test.beforeEach(async ({ page }) => {
    // Never reach Google from tests, but record the attempts
    await page.route(/googletagmanager\.com|google-analytics\.com/, (route) => route.abort());
  });

  const hits = (page: import("@playwright/test").Page) => {
    const urls: string[] = [];
    page.on("request", (r) => /googletagmanager\.com/.test(r.url()) && urls.push(r.url()));
    return urls;
  };

  test("nothing from Google loads before the visitor chooses", async ({ page }) => {
    const urls = hits(page);
    await page.goto("/");
    await expect(page.getByRole("region", { name: "Cookie consent" })).toBeVisible();
    await page.waitForTimeout(1500);
    expect(urls).toEqual([]);
  });

  test("declining keeps analytics off and remembers the choice", async ({ page }) => {
    const urls = hits(page);
    await page.goto("/");
    await page.getByRole("button", { name: "Decline" }).click();
    await expect(page.getByRole("region", { name: "Cookie consent" })).toBeHidden();
    await page.reload();
    await page.waitForTimeout(1000);
    await expect(page.getByRole("region", { name: "Cookie consent" })).toBeHidden();
    expect(urls).toEqual([]);
  });

  test("accepting loads analytics, and the footer link lets the visitor change their mind", async ({ page }) => {
    const urls = hits(page);
    await page.goto("/");
    await page.getByRole("button", { name: "Accept analytics" }).click();
    await expect.poll(() => urls.length).toBeGreaterThan(0);

    await page.getByRole("button", { name: "Cookie settings" }).click();
    await expect(page.getByRole("region", { name: "Cookie consent" })).toBeVisible();
    await page.getByRole("button", { name: "Decline" }).click();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("siam_cookie_consent")!).choice)).toBe("denied");
  });
});

test.describe("sites without analytics", () => {
  test.skip(analyticsBuild, "this build has analytics configured");

  test("show no banner and no cookie settings link", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("region", { name: "Cookie consent" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Cookie settings" })).toHaveCount(0);
  });
});
