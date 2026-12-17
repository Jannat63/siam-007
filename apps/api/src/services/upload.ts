import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { open, unlink } from "node:fs/promises";
import type { NextFunction, Request, Response } from "express";
import { extname, resolve } from "node:path";
import multer from "multer";
import { env } from "../config/env";

/**
 * Local-disk uploads. Fine for a single server with a persistent volume.
 * To use Cloudflare R2 or S3 instead, replace this module with one that streams to the bucket
 * and returns the public URL. The admin UI only depends on the returned `url`.
 */
export const uploadDir = resolve(process.cwd(), env.UPLOAD_DIR);
mkdirSync(uploadDir, { recursive: true });

const allowed: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

export const imageUpload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (_req, file, cb) => {
      const ext = allowed[file.mimetype] ?? extname(file.originalname).toLowerCase();
      cb(null, `${Date.now()}-${randomBytes(6).toString("hex")}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!allowed[file.mimetype]) {
      cb(new Error("Upload: only JPG, PNG, WebP or AVIF images are allowed"));
      return;
    }
    cb(null, true);
  },
});

/** Confirms the saved file really is the image type it claims to be (the browser-sent type is not trusted). */
function looksLikeImage(head: Buffer): boolean {
  const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  const isPng = head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isWebp = head.subarray(0, 4).toString("latin1") === "RIFF" && head.subarray(8, 12).toString("latin1") === "WEBP";
  const isAvif = head.subarray(4, 8).toString("latin1") === "ftyp" && /^(avif|avis)$/.test(head.subarray(8, 12).toString("latin1"));
  return isJpeg || isPng || isWebp || isAvif;
}

export async function verifyUploadedImage(req: Request, res: Response, next: NextFunction): Promise<void> {
  const file = req.file;
  if (!file) {
    next();
    return;
  }
  try {
    const handle = await open(file.path, "r");
    const head = Buffer.alloc(16);
    try {
      await handle.read(head, 0, 16, 0);
    } finally {
      await handle.close();
    }
    if (!looksLikeImage(head)) {
      await unlink(file.path).catch(() => undefined);
      res.status(400).json({ error: "That file is not a valid JPG, PNG, WebP or AVIF image" });
      return;
    }
    next();
  } catch (e) {
    await unlink(file.path).catch(() => undefined);
    next(e);
  }
}
