// Starts the production server from the standalone build.
// Next.js leaves static files and /public out of the standalone folder, so they are copied in first.
import { spawn } from "node:child_process";
import { cpSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const out = resolve(root, ".next/standalone/apps/web");

if (!existsSync(resolve(out, "server.js"))) {
  console.error("No production build found. Run `npm run build` first.");
  process.exit(1);
}

cpSync(resolve(root, ".next/static"), resolve(out, ".next/static"), { recursive: true });
if (existsSync(resolve(root, "public"))) cpSync(resolve(root, "public"), resolve(out, "public"), { recursive: true });

const child = spawn(process.execPath, [resolve(out, "server.js")], {
  stdio: "inherit",
  env: { HOSTNAME: "0.0.0.0", PORT: "3000", ...process.env },
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
child.on("exit", (code) => process.exit(code ?? 0));
