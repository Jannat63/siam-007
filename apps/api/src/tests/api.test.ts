import { createServer, type Server } from "node:http";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  ORIGIN,
  app,
  createAdmin,
  freshIp,
  prisma,
  request,
  resetDb,
  signedInAgent,
} from "./helpers";

const validLead = {
  name: "Karim Hossain",
  email: "karim@example.com",
  message: "We need help with SEO for our online shop.",
};

beforeAll(async () => {
  await resetDb();
});
afterAll(async () => {
  await prisma.$disconnect();
});

describe("health", () => {
  it("reports liveness and readiness", async () => {
    expect((await request(app).get("/api/health")).body).toEqual({ ok: true });
    expect((await request(app).get("/api/ready")).body).toEqual({ ok: true });
  });

  it("returns JSON 404 for unknown routes and 400 for malformed JSON", async () => {
    const missing = await request(app).get("/api/nope");
    expect(missing.status).toBe(404);
    const bad = await request(app).post("/api/leads").set("Content-Type", "application/json").send("{not json");
    expect(bad.status).toBe(400);
    expect(bad.body.error).toBeTruthy();
  });

  it("sets security headers and does not reveal the framework", async () => {
    const res = await request(app).get("/api/health");
    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-request-id"]).toBeTruthy();
  });
});

describe("leads (public)", () => {
  beforeEach(resetDb);

  it("rejects invalid input with field errors", async () => {
    const res = await request(app).post("/api/leads").set("X-Forwarded-For", freshIp()).send({ name: "K", email: "nope" });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.fields)).toEqual(expect.arrayContaining(["name", "email", "message"]));
  });

  it("rejects line breaks in the name (email header injection)", async () => {
    const res = await request(app)
      .post("/api/leads")
      .set("X-Forwarded-For", freshIp())
      .send({ ...validLead, name: "Karim\r\nBcc: victim@example.com" });
    expect(res.status).toBe(400);
    expect(res.body.fields.name).toBeTruthy();
  });

  it("saves a valid lead", async () => {
    const res = await request(app).post("/api/leads").set("X-Forwarded-For", freshIp()).send(validLead);
    expect(res.status).toBe(201);
    const rows = await prisma.lead.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ name: "Karim Hossain", status: "NEW", source: "contact" });
  });

  it("accepts but silently drops honeypot submissions", async () => {
    const res = await request(app)
      .post("/api/leads")
      .set("X-Forwarded-For", freshIp())
      .send({ ...validLead, hp: "http://spam.example" });
    expect(res.status).toBe(201);
    expect(await prisma.lead.count()).toBe(0);
  });

  it("rate limits after 6 successful submissions from one address, but not failed ones", async () => {
    const ip = freshIp();
    for (let i = 0; i < 8; i++) {
      expect((await request(app).post("/api/leads").set("X-Forwarded-For", ip).send({ name: "x" })).status).toBe(400);
    }
    for (let i = 0; i < 6; i++) {
      expect((await request(app).post("/api/leads").set("X-Forwarded-For", ip).send(validLead)).status).toBe(201);
    }
    expect((await request(app).post("/api/leads").set("X-Forwarded-For", ip).send(validLead)).status).toBe(429);
  });
});

describe("admin authentication", () => {
  beforeEach(async () => {
    await resetDb();
    await createAdmin();
  });

  it("blocks every admin route without a session", async () => {
    for (const path of ["/me", "/stats", "/leads", "/posts", "/case-studies", "/settings"]) {
      expect((await request(app).get(`/api/admin${path}`)).status, path).toBe(401);
    }
  });

  it("rejects wrong passwords and unknown emails with the same message", async () => {
    const wrong = await request(app)
      .post("/api/admin/login")
      .set("X-Forwarded-For", freshIp())
      .send({ email: ADMIN_EMAIL, password: "wrong-password" });
    const unknown = await request(app)
      .post("/api/admin/login")
      .set("X-Forwarded-For", freshIp())
      .send({ email: "nobody@test.local", password: "wrong-password" });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.error).toBe(unknown.body.error);
  });

  it("signs in with an httpOnly cookie, then out again", async () => {
    const agent = request.agent(app);
    agent.set("X-Forwarded-For", freshIp());
    const login = await agent.post("/api/admin/login").send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    expect(login.status).toBe(200);
    const cookie = String(login.headers["set-cookie"]);
    expect(cookie).toMatch(/siam_admin=/);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    expect((await agent.get("/api/admin/me")).body).toEqual({ email: ADMIN_EMAIL });

    await agent.post("/api/admin/logout").expect(204);
    expect((await agent.get("/api/admin/me")).status).toBe(401);
  });

  it("rejects admin writes that come from another website", async () => {
    const agent = await signedInAgent();
    const res = await agent.post("/api/admin/faqs").set("Origin", "https://evil.example").send({});
    expect(res.status).toBe(403);
    const ok = await agent.patch("/api/admin/leads/1").set("Origin", ORIGIN).send({ status: "WON" });
    expect(ok.status).not.toBe(403);
  });

  it("locks an account after 20 failed attempts, whatever the IP", async () => {
    let last = 0;
    for (let i = 0; i < 21; i++) {
      last = (
        await request(app)
          .post("/api/admin/login")
          .set("X-Forwarded-For", freshIp())
          .send({ email: "target@test.local", password: "guess-" + i })
      ).status;
    }
    expect(last).toBe(429);
  });

  it("ends a session when the account is deleted", async () => {
    const agent = await signedInAgent();
    await prisma.adminUser.deleteMany();
    expect((await agent.get("/api/admin/me")).status).toBe(401);
  });
});

describe("password change", () => {
  beforeEach(async () => {
    await resetDb();
    await createAdmin();
  });

  it("validates input", async () => {
    const agent = await signedInAgent();
    const wrongCurrent = await agent.post("/api/admin/password").send({ currentPassword: "nope-nope-nope", newPassword: "a-brand-new-password-1" });
    expect(wrongCurrent.status).toBe(400);
    const tooShort = await agent.post("/api/admin/password").send({ currentPassword: ADMIN_PASSWORD, newPassword: "short" });
    expect(tooShort.status).toBe(400);
    const same = await agent.post("/api/admin/password").send({ currentPassword: ADMIN_PASSWORD, newPassword: ADMIN_PASSWORD });
    expect(same.status).toBe(400);
  });

  it("changes the password, keeps this session and ends other sessions", async () => {
    const mine = await signedInAgent();
    const other = await signedInAgent();
    const newPassword = "a-brand-new-password-1";

    const res = await mine.post("/api/admin/password").send({ currentPassword: ADMIN_PASSWORD, newPassword });
    expect(res.status).toBe(200);

    expect((await mine.get("/api/admin/me")).status).toBe(200);
    expect((await other.get("/api/admin/me")).status).toBe(401);

    const oldLogin = await request(app).post("/api/admin/login").set("X-Forwarded-For", freshIp()).send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    expect(oldLogin.status).toBe(401);
    const newLogin = await request(app).post("/api/admin/login").set("X-Forwarded-For", freshIp()).send({ email: ADMIN_EMAIL, password: newPassword });
    expect(newLogin.status).toBe(200);
  });
});

describe("admin content", () => {
  beforeEach(async () => {
    await resetDb();
    await createAdmin();
  });

  const post = {
    slug: "what-is-aeo",
    title: "What is answer engine optimization?",
    excerpt: "A short explanation of AEO and why it matters now.",
    body: "## Heading\n\nSome **markdown** body text.",
    published: true,
  };

  it("publishes a post, stamps the date once and hides the body from the list", async () => {
    const agent = await signedInAgent();
    const created = await agent.post("/api/admin/posts").send(post);
    expect(created.status).toBe(201);
    expect(created.body.publishedAt).toBeTruthy();

    const list = await request(app).get("/api/posts");
    expect(list.body).toHaveLength(1);
    expect(list.body[0].body).toBeUndefined();
    expect((await request(app).get("/api/posts/what-is-aeo")).body.body).toContain("markdown");

    const stamped = created.body.publishedAt;
    const edited = await agent.put(`/api/admin/posts/${created.body.id}`).send({ title: "What is AEO, really?" });
    expect(edited.body.publishedAt).toBe(stamped);
  });

  it("hides unpublished posts publicly", async () => {
    const agent = await signedInAgent();
    const created = await agent.post("/api/admin/posts").send(post);
    await agent.put(`/api/admin/posts/${created.body.id}`).send({ published: false });
    expect((await request(app).get("/api/posts/what-is-aeo")).status).toBe(404);
    expect((await request(app).get("/api/posts")).body).toHaveLength(0);
  });

  it("rejects duplicate and malformed slugs and bad ids", async () => {
    const agent = await signedInAgent();
    await agent.post("/api/admin/posts").send(post).expect(201);
    expect((await agent.post("/api/admin/posts").send(post)).status).toBe(409);
    expect((await agent.post("/api/admin/posts").send({ ...post, slug: "Bad Slug!" })).status).toBe(400);
    expect((await agent.get("/api/admin/posts/abc")).status).toBe(404);
    expect((await agent.get("/api/admin/posts/99999")).status).toBe(404);
    expect((await agent.delete("/api/admin/posts/-5")).status).toBe(404);
  });

  it("keeps draft testimonials and case studies off the public site", async () => {
    const agent = await signedInAgent();
    await agent
      .post("/api/admin/testimonials")
      .send({ name: "Aisha Rahman", role: "Founder", quote: "Siam fixed our site structure and leads doubled within a quarter.", published: false })
      .expect(201);
    await agent
      .post("/api/admin/case-studies")
      .send({ slug: "draft-study", title: "A draft study", industry: "Retail", summary: "A short summary of the draft.", published: false })
      .expect(201);
    expect((await request(app).get("/api/testimonials")).body).toHaveLength(0);
    expect((await request(app).get("/api/case-studies")).body).toHaveLength(0);
    expect((await request(app).get("/api/case-studies/draft-study")).status).toBe(404);
  });

  it("manages the lead workflow", async () => {
    const agent = await signedInAgent();
    await request(app).post("/api/leads").set("X-Forwarded-For", freshIp()).send(validLead).expect(201);
    const [lead] = (await agent.get("/api/admin/leads")).body;
    expect(lead.status).toBe("NEW");
    expect((await agent.patch(`/api/admin/leads/${lead.id}`).send({ status: "CONTACTED" })).body.status).toBe("CONTACTED");
    expect((await agent.patch(`/api/admin/leads/${lead.id}`).send({ status: "MAYBE" })).status).toBe(400);
    expect((await agent.get("/api/admin/stats")).body).toMatchObject({ totalLeads: 1, newLeads: 0 });
    await agent.delete(`/api/admin/leads/${lead.id}`).expect(204);
  });
});

describe("site settings", () => {
  beforeEach(async () => {
    await resetDb();
    await createAdmin();
  });

  it("only accepts known keys with valid values", async () => {
    const agent = await signedInAgent();
    expect((await agent.put("/api/admin/settings/notAKey").send({ value: "x" })).status).toBe(400);
    expect((await agent.put("/api/admin/settings/email").send({ value: "not-an-email" })).status).toBe(400);
    expect((await agent.put("/api/admin/settings/bookingUrl").send({ value: "javascript:alert(1)" })).status).toBe(400);
    expect((await agent.put("/api/admin/settings/bookingUrl").send({ value: "http://insecure.example" })).status).toBe(400);
    expect((await agent.put("/api/admin/settings/whatsapp").send({ value: "+880 1751" })).status).toBe(400);
    expect((await agent.put("/api/admin/settings/heroStats").send({ value: "not an array" })).status).toBe(400);
    expect((await agent.put("/api/admin/settings/city").send({ value: "Line one\nLine two" })).status).toBe(400);
  });

  it("stores a valid value and serves it publicly", async () => {
    const agent = await signedInAgent();
    expect((await agent.put("/api/admin/settings/city").send({ value: "Khulna" })).status).toBe(200);
    expect((await agent.put("/api/admin/settings/heroStats").send({ value: [{ value: "+10%", label: "Growth" }] })).status).toBe(200);
    const pub = (await request(app).get("/api/settings/public")).body;
    expect(pub.city).toBe("Khulna");
    expect(pub.heroStats).toEqual([{ value: "+10%", label: "Growth" }]);
  });
});

describe("image upload", () => {
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64",
  );

  beforeEach(async () => {
    await resetDb();
    await createAdmin();
  });

  it("accepts a real image and serves it with safe headers", async () => {
    const agent = await signedInAgent();
    const res = await agent.post("/api/admin/upload").attach("file", png, { filename: "pixel.png", contentType: "image/png" });
    expect(res.status).toBe(201);
    expect(res.body.url).toMatch(/^\/uploads\/[\w-]+\.png$/);
    const served = await request(app).get(res.body.url);
    expect(served.status).toBe(200);
    expect(served.headers["x-content-type-options"]).toBe("nosniff");
    expect(served.headers["content-security-policy"]).toContain("default-src 'none'");
  });

  it("rejects HTML or scripts disguised as an image", async () => {
    const agent = await signedInAgent();
    const res = await agent
      .post("/api/admin/upload")
      .attach("file", Buffer.from("<html><script>alert(1)</script></html>"), { filename: "evil.png", contentType: "image/png" });
    expect(res.status).toBe(400);
  });

  it("rejects non-image types, SVG and oversized files", async () => {
    const agent = await signedInAgent();
    const svg = await agent.post("/api/admin/upload").attach("file", Buffer.from("<svg/>"), { filename: "a.svg", contentType: "image/svg+xml" });
    expect(svg.status).toBe(400);
    const big = await agent
      .post("/api/admin/upload")
      .attach("file", Buffer.concat([png, Buffer.alloc(5 * 1024 * 1024 + 1)]), { filename: "big.png", contentType: "image/png" });
    expect(big.status).toBe(400);
    expect((await request(app).post("/api/admin/upload")).status).toBe(401);
  });
});

describe("site refresh after admin edits", () => {
  let server: Server;
  const calls: { method?: string; url?: string; secret?: string }[] = [];

  beforeAll(async () => {
    server = createServer((req, res) => {
      calls.push({ method: req.method, url: req.url, secret: String(req.headers["x-revalidate-secret"]) });
      res.end("ok");
    });
    await new Promise<void>((resolve) => server.listen(39517, "127.0.0.1", resolve));
  });
  afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));
  beforeEach(async () => {
    calls.length = 0;
    await resetDb();
    await createAdmin();
  });

  it("asks the website to refresh once after a burst of edits", async () => {
    const agent = await signedInAgent();
    await agent.put("/api/admin/settings/city").send({ value: "Khulna" }).expect(200);
    await agent.put("/api/admin/settings/country").send({ value: "Bangladesh" }).expect(200);
    await new Promise((r) => setTimeout(r, 1200));
    expect(calls).toEqual([{ method: "POST", url: "/revalidate/", secret: "test-revalidate-secret-123" }]);
  });
});
