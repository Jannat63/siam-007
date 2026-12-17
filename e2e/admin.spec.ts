import { ADMIN_EMAIL, ADMIN_PASSWORD, RUN, adminApi, expect, test } from "./fixtures";
import type { Page } from "@playwright/test";

/** Signs in and, unless told the password is wrong, waits until the dashboard has opened. */
async function signIn(page: Page, password = ADMIN_PASSWORD, expectSuccess = true) {
  await page.goto("/admin/login/");
  await page.fill("#email", ADMIN_EMAIL);
  await page.fill("#password", password);
  await page.click("button[type=submit]");
  if (expectSuccess) await expect(page).toHaveURL(/\/admin\/$/);
}

// These share one signed-in browser session and one admin account, so they run in order
test.describe.configure({ mode: "serial" });

test("signed-out visitors are sent to the login page", async ({ page }) => {
  await page.goto("/admin/");
  await expect(page).toHaveURL(/\/admin\/login\/$/);
});

test("a wrong password is refused with a clear message", async ({ page }) => {
  await signIn(page, "definitely-the-wrong-password", false);
  await expect(page.locator("form [role=alert]")).toContainText(/incorrect/i);
  await expect(page).toHaveURL(/\/admin\/login\/$/);
});

test("signing in opens the dashboard, and signing out closes it", async ({ page }) => {
  await signIn(page);
  await expect(page).toHaveURL(/\/admin\/$/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login\/$/);
  await page.goto("/admin/leads/");
  await expect(page).toHaveURL(/\/admin\/login\/$/);
});

test("a new enquiry shows in Leads and its status can be changed", async ({ page, request }) => {
  const name = `Lead Person ${RUN}`;
  const sent = await request.post("/api/leads/", {
    data: { name, email: "lead@example.com", message: "I would like help with local SEO for my shop." },
  });
  expect(sent.status()).toBe(201);

  await signIn(page);
  await page.goto("/admin/leads/");
  const row = page.locator("li", { has: page.locator("summary", { hasText: name }) });
  await row.locator("summary").click();
  await row.locator("select").selectOption("CONTACTED");
  await expect(row.locator("summary")).toContainText("Contacted");

  await page.reload();
  await expect(page.locator("summary", { hasText: name })).toContainText("Contacted");
});

test("a case study can be created, appears publicly, and can be deleted", async ({ page, request }) => {
  const title = `E2E Case Study ${RUN}`;
  const slug = `e2e-case-study-${RUN}`;
  await signIn(page);
  await page.goto("/admin/case-studies/");
  await page.getByRole("button", { name: /Add case study/ }).click();
  await page.fill("#f-title", title);
  await page.fill("#f-industry", "Dental clinic");
  await page.fill("#f-summary", "A test summary that is long enough to pass validation.");
  await page.fill("#f-results", '[{"label":"Calls","value":"+80%","source":"GBP insights","dateRange":"Q3 2026"}]');
  await page.check("input[type=checkbox]");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText(title).first()).toBeVisible();

  await expect.poll(async () => (await request.get(`/case-study/${slug}/`)).status(), { timeout: 15_000 }).toBe(200);

  // Delete through the interface (it asks for confirmation first)
  page.once("dialog", (d) => void d.accept());
  await page.getByRole("row", { name: new RegExp(title) }).getByRole("button", { name: "Edit" }).click();
  await page.getByRole("button", { name: "Delete" }).click();
  await expect.poll(async () => (await request.get(`/case-study/${slug}/`)).status(), { timeout: 15_000 }).toBe(404);
});

test("site settings reject invalid values and say why", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/settings/");
  await page.waitForSelector("#s-email");
  const original = await page.inputValue("#s-email");
  await page.fill("#s-email", "not-an-email");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.locator("main [role=alert], [role=alert]").first()).toBeVisible();
  await page.reload();
  await page.waitForSelector("#s-email");
  expect(await page.inputValue("#s-email")).toBe(original);
});

test("unknown admin sections give a not-found message", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/not-a-section/");
  await expect(page.locator("h1")).toContainText(/does not exist/i);
});

test("changing the password signs out other devices and keeps this one", async ({ page, browser, request }) => {
  const newPassword = `new-password-${RUN}-abcdef`;
  const other = await browser.newContext();
  const otherPage = await other.newPage();

  try {
    await signIn(page);
    await signIn(otherPage);
    await expect(otherPage).toHaveURL(/\/admin\/$/);

    await page.goto("/admin/account/");
    await page.fill("#currentPassword", "wrong-current-password");
    await page.fill("#newPassword", newPassword);
    await page.fill("#confirm", newPassword);
    await page.getByRole("button", { name: "Change password" }).click();
    await expect(page.locator("form [role=alert]")).toContainText(/incorrect/i);

    await page.fill("#currentPassword", ADMIN_PASSWORD);
    await page.fill("#confirm", "does-not-match-at-all");
    await page.getByRole("button", { name: "Change password" }).click();
    await expect(page.locator("#confirm-error")).toBeVisible();

    await page.fill("#confirm", newPassword);
    await page.getByRole("button", { name: "Change password" }).click();
    await expect(page.getByRole("status")).toContainText("Password changed");

    // This browser stays signed in; the other one is now signed out
    await page.goto("/admin/");
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    await otherPage.goto("/admin/leads/");
    await expect(otherPage).toHaveURL(/\/admin\/login\/$/);
  } finally {
    // Always put the original password back, using the session this browser already has
    // (signing in again could be refused by the rate limiter). If the change never happened
    // this is simply rejected, which is harmless.
    await page.request.post("/api/admin/password/", { data: { currentPassword: newPassword, newPassword: ADMIN_PASSWORD } });
    await other.close();
  }
  // And confirm the original password works again
  await adminApi(request);
});
