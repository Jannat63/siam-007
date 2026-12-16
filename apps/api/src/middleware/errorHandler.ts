import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { isProd } from "../config/env";

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ error: "Not found" });
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ZodError) {
    res.status(400).json({ error: "Invalid input", fields: err.flatten().fieldErrors });
    return;
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      res.status(409).json({ error: "That value is already in use (for example a duplicate slug)." });
      return;
    }
    if (err.code === "P2025") {
      res.status(404).json({ error: "Not found" });
      return;
    }
  }
  if (err instanceof Error && err.message.startsWith("Upload:")) {
    res.status(400).json({ error: err.message.replace("Upload: ", "") });
    return;
  }
  console.error(err);
  res.status(500).json({ error: isProd ? "Something went wrong" : String(err) });
}
