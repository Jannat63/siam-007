import { config } from "dotenv";
import { resolve } from "node:path";
import { z } from "zod";

// Repo-level .env first, then an optional app-level .env
config({ path: resolve(process.cwd(), "../../.env") });
config();

const emptyToUndefined = (v: unknown) => (v === "" ? undefined : v);

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().default(4000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters"),
  WEB_ORIGIN: z.string().url().default("http://localhost:3000"),
  SMTP_HOST: z.preprocess(emptyToUndefined, z.string().optional()),
  SMTP_PORT: z.preprocess(emptyToUndefined, z.coerce.number().int().optional()),
  SMTP_USER: z.preprocess(emptyToUndefined, z.string().optional()),
  SMTP_PASS: z.preprocess(emptyToUndefined, z.string().optional()),
  MAIL_FROM: z.string().default("Siam Samin <siam@siamsamin.com>"),
  MAIL_TO: z.string().default("siam@siamsamin.com"),
  UPLOAD_DIR: z.string().default("uploads"),
  // Sign-in attempts allowed per IP address per 15 minutes. Only raise this for automated tests.
  LOGIN_ATTEMPTS_PER_15_MIN: z.coerce.number().int().min(1).max(10_000).default(10),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
  // Number of reverse proxies in front of the API (Caddy = 1). Needed for correct client IPs and rate limits.
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(1),
  // Where the API reaches the Next.js server, to refresh cached pages after admin edits (optional)
  WEB_INTERNAL_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
  REVALIDATE_SECRET: z.preprocess(emptyToUndefined, z.string().min(16).optional()),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment variables:", z.flattenError(parsed.error).fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === "production";

// Refuse to start in production with obviously unsafe settings
if (isProd) {
  const problems: string[] = [];
  if (env.JWT_SECRET.length < 32 || /replace-with|changeme|secret$/i.test(env.JWT_SECRET)) {
    problems.push("JWT_SECRET must be a random string of at least 32 characters");
  }
  if (!env.WEB_ORIGIN.startsWith("https://")) {
    problems.push("WEB_ORIGIN must be an https:// URL in production");
  }
  if (problems.length) {
    console.error(`Unsafe production configuration:\n- ${problems.join("\n- ")}`);
    process.exit(1);
  }
}
