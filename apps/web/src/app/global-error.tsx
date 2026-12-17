"use client";

/**
 * Last-resort error page, used when the root layout itself fails.
 * It replaces the whole document, so it cannot rely on the site's CSS and uses inline styles.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#eef1ec", color: "#0d1f22" }}>
        <main style={{ maxWidth: 640, margin: "0 auto", padding: "96px 24px" }}>
          <h1 style={{ fontSize: 36, lineHeight: 1.15 }}>Something went wrong</h1>
          <p style={{ fontSize: 18, lineHeight: 1.6, color: "#4d6066" }}>
            The site could not load. Please try again in a moment.
            {error.digest ? ` Reference: ${error.digest}.` : ""}
          </p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 16, padding: "14px 24px", fontSize: 16, fontWeight: 600, background: "#0d1f22", color: "#eef1ec", border: 0, borderRadius: 6, cursor: "pointer" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
