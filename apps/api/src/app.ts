import { randomUUID } from "node:crypto";
import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { env } from "./config/env";
import { logger } from "./lib/logger";
import { errorHandler, notFound } from "./middleware/errorHandler";
import { apiLimiter } from "./middleware/rateLimit";
import { adminRouter } from "./routes/admin";
import { publicRouter } from "./routes/public";
import { uploadDir } from "./services/upload";

export function createApp() {
  const app = express();

  // Number of reverse proxies in front of the API. Wrong values break client IPs and rate limits.
  app.set("trust proxy", env.TRUST_PROXY_HOPS);
  app.disable("x-powered-by");

  app.use(
    pinoHttp({
      logger,
      // Reuse the proxy's request ID so one request can be followed across Caddy, web and API
      genReqId: (req, res) => {
        const incoming = req.headers["x-request-id"];
        const id = typeof incoming === "string" && /^[\w-]{8,64}$/.test(incoming) ? incoming : randomUUID();
        res.setHeader("x-request-id", id);
        return id;
      },
      // Health checks every few seconds would drown real traffic
      autoLogging: { ignore: (req) => req.url === "/api/health" || req.url === "/api/ready" },
      customLogLevel: (_req, res, err) => (err || res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info"),
      // req.ip honours TRUST_PROXY_HOPS, so this is the visitor's address, not the proxy's
      customProps: (req) => ({ clientIp: req.ip }),
      serializers: {
        req: (req) => ({ id: req.id, method: req.method, url: req.url, remoteAddress: req.remoteAddress }),
        res: (res) => ({ statusCode: res.statusCode }),
      },
    }),
  );
  app.use(compression());
  app.use(
    helmet({
      // Uploaded images are shown on the website origin
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );
  app.use(cors({ origin: env.WEB_ORIGIN, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.use(
    "/uploads",
    express.static(uploadDir, {
      maxAge: "30d",
      immutable: true, // file names are random and never reused
      index: false,
      dotfiles: "deny",
      setHeaders: (res) => res.setHeader("Content-Security-Policy", "default-src 'none'; img-src 'self'; style-src 'none'"),
    }),
  );

  app.use("/api", apiLimiter);
  app.use("/api/admin", adminRouter);
  app.use("/api", publicRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
