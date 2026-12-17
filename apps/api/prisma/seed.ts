import { config } from "dotenv";
import { resolve } from "node:path";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { caseStudies, homeFaqs, siteDefaults } from "@siam/shared";

config({ path: resolve(process.cwd(), "../../.env") });
config();

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  // Admin user
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 12 || password.length > 72) {
      throw new Error("ADMIN_PASSWORD must be between 12 and 72 characters");
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const existing = await prisma.adminUser.findUnique({ where: { email } });
    if (!existing) {
      await prisma.adminUser.create({ data: { email, passwordHash } });
      console.log(`Admin user created: ${email}`);
    } else if (process.env.RESET_ADMIN_PASSWORD === "true") {
      await prisma.adminUser.update({ where: { email }, data: { passwordHash } });
      console.log(`Admin password reset: ${email}`);
    } else {
      // Never overwrite a password that was changed in /admin
      console.log(`Admin user already exists: ${email} (set RESET_ADMIN_PASSWORD=true to reset the password)`);
    }
  } else {
    console.warn("ADMIN_EMAIL / ADMIN_PASSWORD not set: no admin user created.");
  }

  // Settings (only inserted when missing, so edits made in /admin are never overwritten)
  for (const [key, value] of Object.entries(siteDefaults)) {
    await prisma.setting.upsert({
      where: { key },
      update: {},
      create: { key, value: value as never },
    });
  }

  // Case studies (from the current site, still to be verified by Siam).
  // Only seeded into an empty table, so one that was deleted in /admin never comes back.
  const caseStudyCount = await prisma.caseStudy.count();
  for (const cs of caseStudyCount === 0 ? caseStudies : []) {
    await prisma.caseStudy.create({
      data: {
        slug: cs.slug,
        title: cs.title,
        industry: cs.industry,
        summary: cs.summary,
        problem: cs.problem,
        approach: cs.approach,
        results: cs.results as never,
        durationMonths: cs.durationMonths ?? null,
        published: cs.published ?? false,
        order: cs.order ?? 0,
      },
    });
  }

  // FAQs: only seed an empty table
  const faqCount = await prisma.faq.count();
  if (faqCount === 0) {
    await prisma.faq.createMany({
      data: homeFaqs.map((f) => ({
        question: f.question,
        answer: f.answer,
        page: f.page ?? "home",
        order: f.order ?? 0,
      })),
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
