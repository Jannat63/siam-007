import bcrypt from "bcryptjs";
import request from "supertest";
import { createApp } from "../app";
import { prisma } from "../lib/prisma";

export const ADMIN_EMAIL = "admin@test.local";
export const ADMIN_PASSWORD = "test-password-123456";
export const ORIGIN = "http://localhost:3100";

export const app = createApp();

/** Refuses to run against anything that is not clearly a test database. */
export function assertTestDatabase(): void {
  const name = new URL(process.env.DATABASE_URL ?? "postgres://x/none").pathname.slice(1);
  if (!name.endsWith("_test")) throw new Error(`Refusing to run tests against database "${name}"`);
}

export async function resetDb(): Promise<void> {
  assertTestDatabase();
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "Lead","CaseStudy","Post","Testimonial","Faq","Setting","AdminUser" RESTART IDENTITY CASCADE',
  );
}

export async function createAdmin(password = ADMIN_PASSWORD): Promise<void> {
  // Low cost keeps the suite fast; production uses 12
  await prisma.adminUser.create({ data: { email: ADMIN_EMAIL, passwordHash: await bcrypt.hash(password, 4) } });
}

let ipCounter = 0;
/** A distinct client IP per call, so rate limits in one test never affect another. */
export function freshIp(): string {
  ipCounter += 1;
  return `198.51.100.${(ipCounter % 250) + 1}`;
}

/** A supertest agent that is already signed in and keeps its session cookie. */
export async function signedInAgent(password = ADMIN_PASSWORD) {
  const agent = request.agent(app);
  agent.set("X-Forwarded-For", freshIp());
  const res = await agent.post("/api/admin/login").send({ email: ADMIN_EMAIL, password });
  if (res.status !== 200) throw new Error(`Test sign-in failed: ${res.status} ${JSON.stringify(res.body)}`);
  return agent;
}

export { prisma, request };
