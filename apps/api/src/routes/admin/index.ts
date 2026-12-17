import { Router } from "express";
import bcrypt from "bcryptjs";
import {
  adminLoginInput,
  caseStudyInput,
  faqInput,
  leadStatusInput,
  passwordChangeInput,
  postInput,
  siteSettingKeys,
  siteSettingSchemas,
  testimonialInput,
} from "@siam/shared";
import { prisma } from "../../lib/prisma";
import { crudRouter, parseId } from "../../lib/crud";
import {
  clearAuthCookie,
  originCheck,
  requireAdmin,
  setAuthCookie,
  signAdminToken,
} from "../../middleware/auth";
import { accountLimiter, loginLimiter } from "../../middleware/rateLimit";
import { validate } from "../../middleware/validate";
import { imageUpload, verifyUploadedImage } from "../../services/upload";
import { requestSiteRefresh } from "../../services/revalidate";

export const adminRouter = Router();

adminRouter.use(originCheck);

// A real hash so unknown emails take as long to reject as wrong passwords
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);
const BCRYPT_COST = 12;

adminRouter.post("/login", loginLimiter, accountLimiter, validate(adminLoginInput), async (req, res, next) => {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const user = await prisma.adminUser.findUnique({ where: { email } });
    const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok) {
      res.status(401).json({ error: "Email or password is incorrect" });
      return;
    }
    setAuthCookie(res, signAdminToken(user));
    res.json({ email: user.email });
  } catch (e) {
    next(e);
  }
});

adminRouter.post("/logout", (_req, res) => {
  clearAuthCookie(res);
  res.status(204).end();
});

// Everything below needs a valid session
adminRouter.use(requireAdmin);

adminRouter.get("/me", (req, res) => {
  res.json({ email: req.admin?.email });
});

adminRouter.post("/password", loginLimiter, validate(passwordChangeInput), async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body as { currentPassword: string; newPassword: string };
    const user = await prisma.adminUser.findUnique({ where: { id: req.admin!.id } });
    if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      res.status(400).json({ error: "Your current password is incorrect", fields: { currentPassword: ["Incorrect password"] } });
      return;
    }
    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST);
    const updated = await prisma.adminUser.update({ where: { id: user.id }, data: { passwordHash } });
    // Sessions on other devices stop working; this one continues with a fresh cookie
    setAuthCookie(res, signAdminToken(updated));
    req.log.info({ adminId: user.id }, "Admin password changed");
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

adminRouter.get("/stats", async (_req, res, next) => {
  try {
    const [newLeads, totalLeads, caseStudies, posts, testimonials] = await Promise.all([
      prisma.lead.count({ where: { status: "NEW" } }),
      prisma.lead.count(),
      prisma.caseStudy.count(),
      prisma.post.count(),
      prisma.testimonial.count(),
    ]);
    res.json({ newLeads, totalLeads, caseStudies, posts, testimonials });
  } catch (e) {
    next(e);
  }
});

// Leads
adminRouter.get("/leads", async (req, res, next) => {
  try {
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    const valid = ["NEW", "CONTACTED", "WON", "LOST"];
    res.json(
      await prisma.lead.findMany({
        where: status && valid.includes(status) ? { status: status as never } : undefined,
        orderBy: { createdAt: "desc" },
        take: 200,
      }),
    );
  } catch (e) {
    next(e);
  }
});

adminRouter.patch("/leads/:id", validate(leadStatusInput), async (req, res, next) => {
  try {
    const id = parseId(req, res);
    if (id === null) return;
    res.json(
      await prisma.lead.update({
        where: { id },
        data: { status: req.body.status },
      }),
    );
  } catch (e) {
    next(e);
  }
});

adminRouter.delete("/leads/:id", async (req, res, next) => {
  try {
    const id = parseId(req, res);
    if (id === null) return;
    await prisma.lead.delete({ where: { id } });
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

// Content
adminRouter.use(
  "/case-studies",
  crudRouter({
    delegate: prisma.caseStudy,
    schema: caseStudyInput,
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  }),
);

adminRouter.use(
  "/posts",
  crudRouter({
    delegate: prisma.post,
    schema: postInput,
    orderBy: { createdAt: "desc" },
    beforeSave: (data, existing) => {
      // Stamp the publish date the first time a post goes live
      const isPublished = data.published ?? existing?.published;
      if (isPublished && !data.publishedAt && !existing?.publishedAt) {
        return { ...data, publishedAt: new Date() };
      }
      return data;
    },
  }),
);

adminRouter.use(
  "/testimonials",
  crudRouter({
    delegate: prisma.testimonial,
    schema: testimonialInput,
    orderBy: { createdAt: "desc" },
  }),
);

adminRouter.use(
  "/faqs",
  crudRouter({
    delegate: prisma.faq,
    schema: faqInput,
    orderBy: [{ page: "asc" }, { order: "asc" }],
  }),
);

// Settings: only keys that exist in siteDefaults can be stored
adminRouter.get("/settings", async (_req, res, next) => {
  try {
    const rows = await prisma.setting.findMany();
    res.json(Object.fromEntries(rows.map((r) => [r.key, r.value])));
  } catch (e) {
    next(e);
  }
});

adminRouter.put("/settings/:key", async (req, res, next) => {
  try {
    const key = req.params.key;
    if (!(siteSettingKeys as string[]).includes(key)) {
      res.status(400).json({ error: `Unknown setting: ${key}` });
      return;
    }
    if (req.body?.value === undefined) {
      res.status(400).json({ error: "Missing value" });
      return;
    }
    // Each setting has its own rules (email format, https links, digits-only WhatsApp number...)
    const parsed = siteSettingSchemas[key as keyof typeof siteSettingSchemas].safeParse(req.body.value);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid value" });
      return;
    }
    const row = await prisma.setting.upsert({
      where: { key },
      update: { value: parsed.data as never },
      create: { key, value: parsed.data as never },
    });
    requestSiteRefresh();
    res.json(row);
  } catch (e) {
    next(e);
  }
});

// Image upload
adminRouter.post("/upload", imageUpload.single("file"), verifyUploadedImage, (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "No file received" });
    return;
  }
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});
