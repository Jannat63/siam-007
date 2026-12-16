import { Router } from "express";
import type { AnyZodObject } from "zod";

/* eslint-disable @typescript-eslint/no-explicit-any */

interface CrudOptions {
  /** A Prisma model delegate, for example prisma.caseStudy */
  delegate: any;
  schema: AnyZodObject;
  orderBy: any;
  /** Adjust data before create/update (for example to stamp publishedAt) */
  beforeSave?: (data: any, existing?: any) => any;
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
      const row = await delegate.findUnique({ where: { id: Number(req.params.id) } });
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
      res.status(201).json(await delegate.create({ data }));
    } catch (e) {
      next(e);
    }
  });

  router.put("/:id", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const existing = await delegate.findUnique({ where: { id } });
      if (!existing) {
        res.status(404).json({ error: "Not found" });
        return;
      }
      let data = partial.parse(req.body);
      if (beforeSave) data = beforeSave(data, existing);
      res.json(await delegate.update({ where: { id }, data }));
    } catch (e) {
      next(e);
    }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      await delegate.delete({ where: { id: Number(req.params.id) } });
      res.status(204).end();
    } catch (e) {
      next(e);
    }
  });

  return router;
}
