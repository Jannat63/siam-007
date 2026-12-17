/** Runs once when the server starts. Logs configuration mistakes that would otherwise stay silent. */
export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "production") return;
  const warn = (msg: string) => console.warn(JSON.stringify({ level: "warn", service: "siam-web", msg }));

  if (!process.env.API_URL) warn("API_URL is not set: the site will try http://localhost:4000 and fail to load data");
  if (!process.env.REVALIDATE_SECRET) warn("REVALIDATE_SECRET is not set: admin edits will take up to 5 minutes to appear");
  if (!process.env.NEXT_PUBLIC_SITE_URL) warn("NEXT_PUBLIC_SITE_URL was not set at build time: canonical URLs default to https://siamsamin.com");
}
