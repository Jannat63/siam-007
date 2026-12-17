import { env } from "../config/env";
import { logger } from "../lib/logger";

let pending: NodeJS.Timeout | null = null;

/**
 * Tells the Next.js site to drop its cached pages so admin edits show up straight away.
 * Calls are batched (a burst of saves triggers one refresh) and never throw: a failed refresh
 * only means the site catches up on its normal 5 minute cycle.
 */
export function requestSiteRefresh(): void {
  if (!env.WEB_INTERNAL_URL || !env.REVALIDATE_SECRET) return;
  if (pending) clearTimeout(pending);
  pending = setTimeout(() => {
    pending = null;
    void refreshNow();
  }, 500);
  pending.unref();
}

export async function refreshNow(): Promise<boolean> {
  if (!env.WEB_INTERNAL_URL || !env.REVALIDATE_SECRET) return false;
  try {
    const res = await fetch(new URL("/revalidate/", env.WEB_INTERNAL_URL), {
      method: "POST",
      headers: { "x-revalidate-secret": env.REVALIDATE_SECRET },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      logger.warn({ status: res.status }, "Site refresh was rejected");
      return false;
    }
    logger.info("Site cache refreshed");
    return true;
  } catch (err) {
    logger.warn({ err }, "Site refresh failed; pages will update on the normal cycle");
    return false;
  }
}

/** Used once at startup: the web container may still be starting, so try a few times. */
export async function refreshOnBoot(): Promise<void> {
  if (!env.WEB_INTERNAL_URL || !env.REVALIDATE_SECRET) return;
  for (let attempt = 1; attempt <= 6; attempt++) {
    if (await refreshNow()) return;
    await new Promise((r) => setTimeout(r, 10_000));
  }
}
