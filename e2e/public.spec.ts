import { ADMIN_PASSWORD, RUN, adminApi, expect, test } from "./fixtures";

const pages = [
  "/",
  "/about/",
  "/services/",
  "/search-engine-optimization-seo/",
  "/services/on-page-seo/",
  "/services/technical-seo/",
  "/services/local-seo/",
  "/services/social-media-marketing/",
  "/answer-engine-optimization-aeo/",
  "/generative-engine-optimization-geo/",
  "/case-study/",
  "/blog/",
  "/contact/",
  "/free-seo-audit/",
  "/privacy-policy/",
  "/cookie-policy/",
  "/terms/",
];

test.describe("pages", () => {
  for (const path of pages) {
    test(`${path} renders with one h1, a canonical URL and no console errors`, async ({ page }) => {
      const problems: string[] = [];
      page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
      page.on("pageerror", (e) => problems.push(e.message));

      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      expect(await page.locator("link[rel=canonical]").getAttribute("href")).toMatch(/\/$/);
      expect(await page.title()).not.toBe("");
      expect(await page.locator("meta[name=description]").getAttribute("content")).toBeTruthy();
      expect(problems).toEqual([]);
    });
  }

  test("home page describes the business for search engines and AI answers", async ({ page }) => {
    await page.goto("/");
    const jsonLd = (await page.locator('script[type="application/ld+json"]').allInnerTexts()).join(" ");
    for (const type of ["Person", "ProfessionalService", "WebSite"]) expect(jsonLd).toContain(`"${type}"`);
    await expect(page.getByRole("link", { name: /skip to/i })).toBeAttached();
  });

  test("unknown pages return a real 404", async ({ page }) => {
    const res = await page.goto("/this-page-does-not-exist/");
    expect(res?.status()).toBe(404);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
  });

  test("uppercase legacy URLs redirect once, lowercase pages do not loop", async ({ request }) => {
    for (const [old, now] of [
      ["/Privacy-Policy/", "/privacy-policy/"],
      ["/Cookie-Policy/", "/cookie-policy/"],
    ]) {
      const redirect = await request.get(old, { maxRedirects: 0 });
      expect(redirect.status()).toBe(301);
      expect(new URL(redirect.headers()["location"]!, "http://x").pathname).toBe(now);
      expect((await request.get(now, { maxRedirects: 0 })).status()).toBe(200);
    }
  });
});

test.describe("security and SEO files", () => {
  test("responses carry security headers", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["content-security-policy"]).toContain("object-src 'none'");
    expect(h["content-security-policy"]).toContain("frame-ancestors 'self'");
    expect(h["strict-transport-security"]).toContain("max-age=");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-frame-options"]).toBe("SAMEORIGIN");
    expect(h["referrer-policy"]).toBeTruthy();
    expect(h["x-powered-by"]).toBeUndefined();
  });

  test("admin pages are never cached and never indexed", async ({ request }) => {
    const res = await request.get("/admin/login/");
    expect(res.headers()["cache-control"]).toContain("no-store");
    expect(await res.text()).toContain("noindex");
  });

  test("robots, sitemap, llms.txt, feed and security.txt are published", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toMatch(/Disallow: \/admin\//);
    expect(robots).toMatch(/Sitemap: .*sitemap\.xml/);

    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const path of ["/about/", "/contact/", "/search-engine-optimization-seo/"]) expect(sitemap).toContain(path);
    expect(sitemap).not.toContain("/admin");

    expect((await request.get("/llms.txt")).status()).toBe(200);
    const feed = await request.get("/feed.xml");
    expect(feed.status()).toBe(200);
    expect(await feed.text()).toMatch(/^<\?xml[\s\S]*<rss version="2.0"/);
    expect(await (await request.get("/.well-known/security.txt")).text()).toContain("Contact:");
  });

  test("the revalidate endpoint is closed to outsiders", async ({ request }) => {
    expect((await request.post("/revalidate/")).status()).toBe(403);
    expect((await request.post("/revalidate/", { headers: { "x-revalidate-secret": "wrong-secret-value-123" } })).status()).toBe(403);
  });
});

test.describe("enquiry forms", () => {
  test("contact form sends a message and the lead is saved", async ({ page, request }) => {
    const name = `Karim Hossain ${RUN}`;
    await page.goto("/contact/");
    await page.fill("#name", name);
    await page.fill("#email", "karim@example.com");
    await page.selectOption("#service", { index: 1 });
    await page.fill("#message", "We run a dental clinic in Khulna and want more calls from Google Maps.");
    await page.click("button[type=submit]");
    await expect(page.getByText("Message received")).toBeVisible();

    const api = await adminApi(request);
    const leads = (await (await api.get("/api/admin/leads/")).json()) as { name: string; source: string }[];
    expect(leads.find((l) => l.name === name)?.source).toBe("contact");
  });

  test("audit form shows server-side field errors, then succeeds", async ({ page }) => {
    await page.goto("/free-seo-audit/");
    // Skip the browser's own checks so the server's validation is what answers
    await page.evaluate(() => document.querySelector("form")!.setAttribute("novalidate", ""));
    await page.fill("#name", "K");
    await page.fill("#email", "not-an-email");
    await page.click("button[type=submit]");
    await expect(page.locator("#name-err")).toBeVisible();
    await expect(page.locator("#email-err")).toBeVisible();

    await page.fill("#name", `Nusrat Jahan ${RUN}`);
    await page.fill("#email", "nusrat@example.com");
    await page.fill("#website", "example.com");
    await page.fill("#message", "Please check why my pages are not ranking on Google.");
    await page.click("button[type=submit]");
    await expect(page.getByText("Message received")).toBeVisible();
  });
});

test.describe("admin edits reach the public site quickly", () => {
  test("a published article appears, and disappears when unpublished", async ({ request }) => {
    const api = await adminApi(request);
    const slug = `e2e-article-${RUN}`;
    const created = await api.post("/api/admin/posts/", {
      data: {
        slug,
        title: `E2E article ${RUN}`,
        excerpt: "An article created by the end-to-end tests.",
        body: "## A heading\n\nSome **markdown** text.",
        published: true,
      },
    });
    expect(created.status()).toBe(201);
    const { id } = (await created.json()) as { id: number };

    try {
      await expect
        .poll(async () => (await request.get(`/blog/${slug}/`)).status(), { timeout: 15_000, message: "article should be live within seconds" })
        .toBe(200);
      const html = await (await request.get(`/blog/${slug}/`)).text();
      expect(html).toContain("<h2");
      expect(html).toContain('"Article"');
      await expect
        .poll(async () => (await (await request.get("/sitemap.xml")).text()).includes(`/blog/${slug}/`), { timeout: 15_000, message: "sitemap lists the article" })
        .toBe(true);
      await expect
        .poll(async () => (await (await request.get("/feed.xml")).text()).includes(`E2E article ${RUN}`), { timeout: 15_000, message: "feed lists the article" })
        .toBe(true);

      await api.put(`/api/admin/posts/${id}/`, { data: { published: false } });
      await expect.poll(async () => (await request.get(`/blog/${slug}/`)).status(), { timeout: 15_000 }).toBe(404);
    } finally {
      await api.delete(`/api/admin/posts/${id}/`);
    }
  });

  test("a changed site setting shows up in the page data", async ({ request }) => {
    const api = await adminApi(request);
    const original = ((await (await request.get("/api/settings/public/")).json()) as { city: string }).city;
    const city = `Testville${RUN}`;
    try {
      expect((await api.put("/api/admin/settings/city/", { data: { value: city } })).status()).toBe(200);
      await expect
        .poll(async () => (await (await request.get("/contact/")).text()).includes(city), { timeout: 15_000 })
        .toBe(true);
    } finally {
      await api.put("/api/admin/settings/city/", { data: { value: original } });
    }
  });
});

// Keeps the unused-import linter honest: ADMIN_PASSWORD is exercised in admin.spec.ts
void ADMIN_PASSWORD;
