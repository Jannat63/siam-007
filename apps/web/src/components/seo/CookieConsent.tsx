"use client";

import Link from "next/link";
import Script from "next/script";
import { useCallback, useEffect, useState } from "react";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const STORAGE_KEY = "siam_cookie_consent";
const OPEN_EVENT = "siam:open-cookie-settings";
const TWELVE_MONTHS = 365 * 24 * 60 * 60 * 1000;

type Choice = "granted" | "denied";

function readChoice(): Choice | null {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as { choice?: Choice; at?: number } | null;
    if (!stored?.choice || !stored.at || Date.now() - stored.at > TWELVE_MONTHS) return null;
    return stored.choice;
  } catch {
    return null;
  }
}

function saveChoice(choice: Choice): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice, at: Date.now() }));
  } catch {
    // Private browsing can block storage. The choice then simply lasts for this page view.
  }
}

/** Removes Google Analytics cookies after a visitor withdraws consent. */
function clearAnalyticsCookies(): void {
  const hosts = [location.hostname, `.${location.hostname}`, `.${location.hostname.split(".").slice(-2).join(".")}`];
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0]?.trim();
    if (!name || !(name === "_ga" || name.startsWith("_ga_") || name === "_gid")) continue;
    for (const domain of hosts) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${domain}`;
    }
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
}

/**
 * Cookie banner plus analytics loader. Google Analytics is only downloaded after a visitor accepts.
 * Renders nothing at all when no analytics ID is configured, because the site then sets no cookies.
 */
export function CookieConsent() {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setChoice(readChoice());
    setReady(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  const decide = useCallback((next: Choice) => {
    saveChoice(next);
    setChoice(next);
    setOpen(false);
    if (next === "denied") {
      if (GA_ID) (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = true;
      clearAnalyticsCookies();
    }
  }, []);

  if (!GA_ID || !ready) return null;

  return (
    <>
      {choice === "granted" ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
          </Script>
        </>
      ) : null}

      {choice === null || open ? (
        <div
          role="region"
          aria-label="Cookie consent"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-ink/20 bg-paper px-5 py-5 shadow-[0_-8px_30px_rgba(13,31,34,0.12)] md:px-8"
        >
          <div className="mx-auto flex max-w-5xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p className="max-w-2xl text-[0.95rem] leading-relaxed">
              I would like to use analytics cookies to see which pages are useful. Nothing is loaded unless you accept, and the site works the same
              either way. Details are in the{" "}
              <Link href="/cookie-policy/" className="font-semibold underline underline-offset-4">
                cookie policy
              </Link>
              .
            </p>
            <div className="flex shrink-0 gap-3">
              <button
                type="button"
                onClick={() => decide("denied")}
                className="inline-flex min-h-12 items-center justify-center rounded-md border border-ink/70 px-6 py-3 font-semibold hover:bg-ink hover:text-paper"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => decide("granted")}
                className="inline-flex min-h-12 items-center justify-center rounded-md bg-ink px-6 py-3 font-semibold text-paper hover:bg-deep"
              >
                Accept analytics
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

/** Footer link that lets visitors change their mind. Hidden when the site sets no cookies. */
export function CookieSettingsButton({ className = "" }: { className?: string }) {
  if (!GA_ID) return null;
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      Cookie settings
    </button>
  );
}
