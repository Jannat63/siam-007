import { createHash } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env, isProd } from "../config/env";
import { prisma } from "../lib/prisma";

export const COOKIE_NAME = "siam_admin";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

interface TokenPayload {
  sub: number;
  email: string;
  /** Fingerprint of the password hash: changing the password signs out every other session */
  pv: string;
}

const fingerprint = (passwordHash: string) =>
  createHash("sha256").update(passwordHash).digest("hex").slice(0, 16);

declare module "express-serve-static-core" {
  interface Request {
    admin?: { id: number; email: string };
  }
}

export function signAdminToken(admin: { id: number; email: string; passwordHash: string }): string {
  const payload: TokenPayload = { sub: admin.id, email: admin.email, pv: fingerprint(admin.passwordHash) };
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "7d" });
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    maxAge: SEVEN_DAYS_MS,
    path: "/",
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: "lax", secure: isProd, path: "/" });
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = req.cookies?.[COOKIE_NAME] as string | undefined;
  if (!token) {
    res.status(401).json({ error: "Not signed in" });
    return;
  }
  let payload: TokenPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] }) as unknown as TokenPayload;
  } catch {
    res.status(401).json({ error: "Session expired. Sign in again." });
    return;
  }
  try {
    // The account must still exist and the password must not have changed since the session began
    const user = await prisma.adminUser.findUnique({ where: { id: payload.sub } });
    if (!user || fingerprint(user.passwordHash) !== payload.pv) {
      clearAuthCookie(res);
      res.status(401).json({ error: "Session expired. Sign in again." });
      return;
    }
    req.admin = { id: user.id, email: user.email };
    next();
  } catch (e) {
    next(e);
  }
}

/** Blocks cross-site writes. The admin UI always calls the API through the web origin. */
export function originCheck(req: Request, res: Response, next: NextFunction): void {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    next();
    return;
  }
  const origin = req.get("origin");
  if (origin && origin !== env.WEB_ORIGIN) {
    res.status(403).json({ error: "Request origin not allowed" });
    return;
  }
  next();
}
