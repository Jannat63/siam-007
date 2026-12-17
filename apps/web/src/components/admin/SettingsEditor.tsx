"use client";

import { useEffect, useState, type FormEvent } from "react";
import { siteDefaults } from "@siam/shared";
import { adminFetch } from "@/lib/admin";

const textFields: { key: keyof typeof siteDefaults; label: string; help?: string }[] = [
  { key: "name", label: "Name" },
  { key: "jobTitle", label: "Job title", help: "Used in structured data for search engines." },
  { key: "tagline", label: "Tagline" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone", help: "As shown on the site, for example +880 1751 946662." },
  { key: "whatsapp", label: "WhatsApp number", help: "Digits only with country code, for example 8801751946662." },
  { key: "city", label: "City", help: "Used in the footer, contact page and structured data." },
  { key: "country", label: "Country" },
  { key: "bookingUrl", label: "Booking link" },
  { key: "linkedin", label: "LinkedIn URL" },
  { key: "facebook", label: "Facebook URL" },
  { key: "yearsExperience", label: "Years of experience", help: "For example 3+." },
];

const input = "mt-2 block w-full rounded-md border border-ink/40 bg-white px-4 py-2.5 focus:border-ink";

export function SettingsEditor() {
  const [values, setValues] = useState<Record<string, string> | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch<Record<string, unknown>>("/settings")
      .then((overrides) => {
        const merged: Record<string, unknown> = { ...siteDefaults, ...overrides };
        const v: Record<string, string> = {};
        for (const f of textFields) v[f.key] = String(merged[f.key] ?? "");
        v.heroStats = JSON.stringify(merged.heroStats ?? [], null, 2);
        setValues(v);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load settings"));
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!values) return;
    setStatus("saving");
    setError("");

    let heroStats: unknown;
    try {
      heroStats = JSON.parse(values.heroStats);
    } catch {
      setError("Homepage numbers are not valid JSON. Check commas, quotes and brackets.");
      setStatus("idle");
      return;
    }

    try {
      for (const f of textFields) {
        await adminFetch(`/settings/${f.key}`, { method: "PUT", body: JSON.stringify({ value: values[f.key].trim() }) });
      }
      await adminFetch("/settings/heroStats", { method: "PUT", body: JSON.stringify({ value: heroStats }) });
      setStatus("saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
      setStatus("idle");
    }
  }

  if (!values) {
    return error ? (
      <p role="alert" className="text-red-900">
        {error}
      </p>
    ) : (
      <p className="text-muted">Loading</p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl">
      <h1 className="text-3xl">Site settings</h1>
      <p className="mt-3 text-muted">Changes appear on the public site within about five minutes.</p>

      {error ? (
        <p role="alert" className="mt-6 rounded-md border border-red-700/40 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </p>
      ) : null}
      {status === "saved" ? (
        <p role="status" className="mt-6 rounded-md border border-good/40 bg-white px-4 py-3 text-sm">
          Saved.
        </p>
      ) : null}

      <div className="mt-8 space-y-6">
        {textFields.map((f) => (
          <div key={f.key}>
            <label htmlFor={`s-${f.key}`} className="font-semibold">
              {f.label}
            </label>
            <input id={`s-${f.key}`} value={values[f.key]} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} className={input} />
            {f.help ? <p className="mt-1.5 text-sm text-muted">{f.help}</p> : null}
          </div>
        ))}

        <div>
          <label htmlFor="s-heroStats" className="font-semibold">
            Homepage numbers (JSON)
          </label>
          <textarea
            id="s-heroStats"
            rows={10}
            value={values.heroStats}
            onChange={(e) => setValues({ ...values, heroStats: e.target.value })}
            className={`${input} font-mono text-sm`}
            spellCheck={false}
          />
          <p className="mt-1.5 text-sm text-muted">
            Each item has a value, a label and an optional note. Only publish numbers you can back up with a screenshot.
          </p>
        </div>
      </div>

      <button type="submit" disabled={status === "saving"} className="mt-10 inline-flex min-h-12 items-center rounded-md bg-ink px-7 font-semibold text-paper hover:bg-deep disabled:opacity-70">
        {status === "saving" ? "Saving" : "Save settings"}
      </button>
    </form>
  );
}
