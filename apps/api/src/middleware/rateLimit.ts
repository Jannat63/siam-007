import rateLimit from "express-rate-limit";
import { env } from "../config/env";

const message = { error: "Too many requests. Please try again later." };

export const leadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 6,
  // Typos and validation errors should not use up a visitor's allowance
  skipFailedRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message,
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.LOGIN_ATTEMPTS_PER_15_MIN,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message,
});

/**
 * Counts failed sign-ins per account, whatever IP they come from, so a botnet cannot
 * keep guessing one password. Successful sign-ins do not count.
 */
export const accountLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `acct:${String(req.body?.email ?? "").toLowerCase().slice(0, 200) || "unknown"}`,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message,
});

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 240,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message,
});
