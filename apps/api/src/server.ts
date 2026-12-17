import type { Server } from "node:http";
import { createApp } from "./app";
import { env } from "./config/env";
import { logger } from "./lib/logger";
import { prisma } from "./lib/prisma";
import { verifyMailTransport } from "./services/email";
import { refreshOnBoot } from "./services/revalidate";

const app = createApp();
const server: Server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT, env: env.NODE_ENV }, "API listening");
  void verifyMailTransport();
  // After a deploy the site may hold pages built without data; ask it to refresh (best effort)
  void refreshOnBoot();
});

let shuttingDown = false;

async function shutdown(signal: string, exitCode = 0): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info({ signal }, "Shutting down");

  // Stop taking new connections, let in-flight requests finish, but never hang a deploy
  const force = setTimeout(() => {
    logger.error("Shutdown timed out, forcing exit");
    process.exit(1);
  }, 10_000);
  force.unref();

  server.close(async (err) => {
    if (err) logger.error({ err }, "Error while closing the server");
    try {
      await prisma.$disconnect();
    } catch (e) {
      logger.error({ err: e }, "Error while closing the database connection");
    }
    process.exit(err ? 1 : exitCode);
  });
  server.closeIdleConnections();
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("unhandledRejection", (reason) => {
  logger.error({ err: reason }, "Unhandled promise rejection");
});
process.on("uncaughtException", (err) => {
  logger.fatal({ err }, "Uncaught exception");
  void shutdown("uncaughtException", 1);
});
