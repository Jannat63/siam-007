import rateLimit from "express-rate-limit";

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
  limit: 10,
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
