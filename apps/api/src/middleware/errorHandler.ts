import type { NextFunction, Request, Response } from "express";
import { z, ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { isProd } from "../config/env";

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ error: "Not found" });
}

// Errors raised by Express itself (bad JSON, body too large) carry a status
function httpStatus(err: unknown): number | undefined {
  if (typeof err !== "object" || err === null) return undefined;
  const status = (err as { status?: unknown; statusCode?: unknown }).status ?? (err as { statusCode?: unknown }).statusCode;
  return typeof status === "number" && status >= 400 && status < 500 ? status : undefined;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ZodError) {
    res.status(400).json({ error: "Invalid input", fields: z.flattenError(err).fieldErrors });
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
  // multer limit errors (file too large and similar)
  if (err instanceof Error && err.name === "MulterError") {
    res.status(400).json({ error: err.message === "File too large" ? "The image is larger than 5 MB" : "Upload failed" });
    return;
  }
  const status = httpStatus(err);
  if (status) {
    const message = status === 413 ? "Request is too large" : status === 400 ? "Malformed request" : "Request could not be processed";
    res.status(status).json({ error: message });
    return;
  }
  // pino-http attaches a logger to each request; it records the error with the request ID
  req.log?.error({ err }, "Unhandled error");
  res.status(500).json({ error: isProd ? "Something went wrong" : String(err), requestId: req.id });
}
