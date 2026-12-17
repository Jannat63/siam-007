import { expect, test as base, type APIRequestContext } from "@playwright/test";

export const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? "e2e-admin@example.test";
export const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "e2e-admin-password-123";

/** Unique per run, so repeated runs against the same database never collide. */
export const RUN = Date.now().toString(36);

/** Tests run with the cookie banner already answered, so it never covers a button. */
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.addInitScript(() => {
      try {
        if (!localStorage.getItem("siam_cookie_consent")) {
          localStorage.setItem("siam_cookie_consent", JSON.stringify({ choice: "denied", at: Date.now() }));
        }
      } catch {
        // storage unavailable: nothing to do
      }
    });
    await use(context);
  },
});

export { base, expect };

/** An API client that is signed in as the admin (the session cookie is kept). */
export async function adminApi(request: APIRequestContext, password = ADMIN_PASSWORD): Promise<APIRequestContext> {
  const res = await request.post("/api/admin/login/", { data: { email: ADMIN_EMAIL, password } });
  expect(res.status(), "admin sign-in through the website origin").toBe(200);
  return request;
}
