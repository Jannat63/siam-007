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
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.adminUser.upsert({
      where: { email },
      update: { passwordHash },
      create: { email, passwordHash },
    });
    console.log(`Admin user ready: ${email}`);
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

  // Case studies (from the current site, still to be verified by Siam)
  for (const cs of caseStudies) {
    await prisma.caseStudy.upsert({
      where: { slug: cs.slug },
      update: {},
      create: {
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
