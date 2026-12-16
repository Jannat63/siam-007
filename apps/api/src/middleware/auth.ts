import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env, isProd } from "../config/env";

export const COOKIE_NAME = "siam_admin";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

interface TokenPayload {
  sub: number;
  email: string;
}

declare module "express-serve-static-core" {
  interface Request {
    admin?: { id: number; email: string };
  }
}

export function signAdminToken(admin: { id: number; email: string }): string {
  const payload: TokenPayload = { sub: admin.id, email: admin.email };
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

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = req.cookies?.[COOKIE_NAME] as string | undefined;
  if (!token) {
    res.status(401).json({ error: "Not signed in" });
    return;
  }
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as unknown as TokenPayload;
    req.admin = { id: payload.sub, email: payload.email };
    next();
  } catch {
    res.status(401).json({ error: "Session expired. Sign in again." });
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
