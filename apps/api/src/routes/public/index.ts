import { Router } from "express";
import { z } from "zod";
import { leadInput } from "@siam/shared";
import { logger } from "../../lib/logger";
import { prisma } from "../../lib/prisma";
import { leadLimiter } from "../../middleware/rateLimit";
import { sendLeadEmails } from "../../services/email";

export const publicRouter = Router();

// Liveness: the process is up
publicRouter.get("/health", (_req, res) => {
  res.json({ ok: true });
});

// Readiness: the process can reach its database. Load balancers and Docker use this one.
publicRouter.get("/ready", async (_req, res) => {
  try {
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise((_, reject) => setTimeout(() => reject(new Error("database timeout")), 3000)),
    ]);
    res.json({ ok: true });
  } catch (err) {
    logger.error({ err }, "Readiness check failed");
    res.status(503).json({ ok: false });
  }
});

publicRouter.post("/leads", leadLimiter, async (req, res, next) => {
  try {
    const parsed = leadInput.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Please check the highlighted fields",
        fields: z.flattenError(parsed.error).fieldErrors,
      });
      return;
    }
    const { hp, ...lead } = parsed.data;

    // Honeypot: pretend it worked so bots do not retry
    if (hp) {
      res.status(201).json({ ok: true });
      return;
    }

    await prisma.lead.create({ data: lead });

    // Email must never block or fail the submission: the lead is already saved
    sendLeadEmails(parsed.data).catch((err) => req.log.error({ err, leadSource: lead.source }, "Lead email failed (the lead itself is saved)"));

    res.status(201).json({ ok: true });
  } catch (e) {
    next(e);
  }
});

publicRouter.get("/case-studies", async (_req, res, next) => {
  try {
    res.json(
      await prisma.caseStudy.findMany({
        where: { published: true },
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      }),
    );
  } catch (e) {
    next(e);
  }
});

publicRouter.get("/case-studies/:slug", async (req, res, next) => {
  try {
    const row = await prisma.caseStudy.findFirst({
      where: { slug: req.params.slug, published: true },
    });
    if (!row) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(row);
  } catch (e) {
    next(e);
  }
});

publicRouter.get("/posts", async (_req, res, next) => {
  try {
    res.json(
      await prisma.post.findMany({
        where: { published: true },
        orderBy: { publishedAt: "desc" },
        omit: { body: true },
      }),
    );
  } catch (e) {
    next(e);
  }
});

publicRouter.get("/posts/:slug", async (req, res, next) => {
  try {
    const row = await prisma.post.findFirst({ where: { slug: req.params.slug, published: true } });
    if (!row) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(row);
  } catch (e) {
    next(e);
  }
});

publicRouter.get("/testimonials", async (_req, res, next) => {
  try {
    res.json(
      await prisma.testimonial.findMany({
        where: { published: true },
        orderBy: { createdAt: "desc" },
      }),
    );
  } catch (e) {
    next(e);
  }
});

publicRouter.get("/faqs", async (req, res, next) => {
  try {
    const page = typeof req.query.page === "string" ? req.query.page : "home";
    res.json(await prisma.faq.findMany({ where: { page }, orderBy: { order: "asc" } }));
  } catch (e) {
    next(e);
  }
});

publicRouter.get("/settings/public", async (_req, res, next) => {
  try {
    const rows = await prisma.setting.findMany();
    res.json(Object.fromEntries(rows.map((r) => [r.key, r.value])));
  } catch (e) {
    next(e);
  }
});
