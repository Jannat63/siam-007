import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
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
