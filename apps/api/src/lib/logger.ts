import pino from "pino";
import { env } from "../config/env";

/** JSON logs in production (easy to ship to any log tool), readable level names in development. */
export const logger = pino({
  level: env.NODE_ENV === "test" ? "silent" : env.LOG_LEVEL,
  base: { service: "siam-api" },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: { level: (label) => ({ level: label }) },
  // Never write credentials or session cookies to logs
  redact: {
    paths: [
      "req.headers.cookie",
      "req.headers.authorization",
      'res.headers["set-cookie"]',
      "req.body.password",
      "req.body.currentPassword",
      "req.body.newPassword",
    ],
    censor: "[redacted]",
  },
});
