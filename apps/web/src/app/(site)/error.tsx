"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Shows up in the browser console and any error-reporting tool added later
    console.error(error);
  }, [error]);

  return (
    <div className="bg-paper py-24 md:py-32">
      <div className="wrap">
        <h1>Something went wrong on our side</h1>
        <p className="mt-6 max-w-xl text-lg text-muted">
          The page could not load. This is usually temporary, so try again in a moment. If it keeps happening, email{" "}
          <a href="mailto:siam@siamsamin.com" className="underline underline-offset-4">
            siam@siamsamin.com
          </a>
          {error.digest ? <> and mention reference {error.digest}</> : null}.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-12 items-center justify-center rounded-md bg-ink px-6 py-3 font-semibold text-paper hover:bg-deep"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center rounded-md border border-ink/70 px-6 py-3 font-semibold hover:bg-ink hover:text-paper"
          >
            Go to the home page
          </Link>
        </div>
      </div>
    </div>
  );
}
