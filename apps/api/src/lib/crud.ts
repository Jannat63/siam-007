import { Router, type Request, type Response } from "express";
import type { ZodObject } from "zod";
import { requestSiteRefresh } from "../services/revalidate";

/* eslint-disable @typescript-eslint/no-explicit-any */

interface CrudOptions {
  /** A Prisma model delegate, for example prisma.caseStudy */
  delegate: any;
  schema: ZodObject;
  orderBy: any;
  /** Adjust data before create/update (for example to stamp publishedAt) */
  beforeSave?: (data: any, existing?: any) => any;
}

/** Reads :id as a positive integer. Sends a 404 and returns null for anything else. */
export function parseId(req: Request, res: Response): number | null {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(404).json({ error: "Not found" });
    return null;
  }
  return id;
}

/** Builds list/get/create/update/delete routes for one admin-managed model. */
export function crudRouter({ delegate, schema, orderBy, beforeSave }: CrudOptions): Router {
  const router = Router();
  const partial = schema.partial();

  router.get("/", async (_req, res, next) => {
    try {
      res.json(await delegate.findMany({ orderBy }));
    } catch (e) {
      next(e);
    }
  });

  router.get("/:id", async (req, res, next) => {
    try {
      const id = parseId(req, res);
      if (id === null) return;
      const row = await delegate.findUnique({ where: { id } });
      if (!row) {
        res.status(404).json({ error: "Not found" });
        return;
      }
      res.json(row);
    } catch (e) {
      next(e);
    }
  });

  router.post("/", async (req, res, next) => {
    try {
      let data = schema.parse(req.body);
      if (beforeSave) data = beforeSave(data);
      const created = await delegate.create({ data });
      requestSiteRefresh();
      res.status(201).json(created);
    } catch (e) {
      next(e);
    }
  });

  router.put("/:id", async (req, res, next) => {
    try {
      const id = parseId(req, res);
      if (id === null) return;
      const existing = await delegate.findUnique({ where: { id } });
      if (!existing) {
        res.status(404).json({ error: "Not found" });
        return;
      }
      let data = partial.parse(req.body);
      if (beforeSave) data = beforeSave(data, existing);
      const updated = await delegate.update({ where: { id }, data });
      requestSiteRefresh();
      res.json(updated);
    } catch (e) {
      next(e);
    }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      const id = parseId(req, res);
      if (id === null) return;
      await delegate.delete({ where: { id } });
      requestSiteRefresh();
      res.status(204).end();
    } catch (e) {
      next(e);
    }
  });

  return router;
}
