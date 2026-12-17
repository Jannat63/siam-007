"use client";

import { useState, type FormEvent } from "react";
import { adminFetch } from "@/lib/admin";

export function LoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(e.currentTarget);
    try {
      await adminFetch("/login", {
        method: "POST",
        body: JSON.stringify({ email: data.get("email"), password: data.get("password") }),
      });
      window.location.href = "/admin/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in");
      setBusy(false);
    }
  }

  const field = "mt-2 block w-full rounded-md border border-ink/40 bg-white px-4 py-3 focus:border-ink";

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-5">
      {error ? (
        <p role="alert" className="rounded-md border border-red-700/40 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </p>
      ) : null}
      <div>
        <label htmlFor="email" className="font-semibold">
          Email
        </label>
        <input id="email" name="email" type="email" required autoComplete="username" className={field} />
      </div>
      <div>
        <label htmlFor="password" className="font-semibold">
          Password
        </label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={field} />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-ink px-6 py-3 font-semibold text-paper hover:bg-deep disabled:opacity-70"
      >
        {busy ? "Signing in" : "Sign in"}
      </button>
    </form>
  );
}
