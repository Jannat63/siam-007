"use client";

import { useState, type FormEvent } from "react";
import { AdminError, adminFetch } from "@/lib/admin";

const field = "mt-2 block w-full rounded-md border border-ink/40 bg-white px-4 py-2.5 focus:border-ink";

export function PasswordForm() {
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setError("");
    setFieldErrors({});
    setDone(false);

    if (data.get("newPassword") !== data.get("confirm")) {
      setFieldErrors({ confirm: ["The two new passwords do not match"] });
      return;
    }

    setBusy(true);
    try {
      await adminFetch("/password", {
        method: "POST",
        body: JSON.stringify({ currentPassword: data.get("currentPassword"), newPassword: data.get("newPassword") }),
      });
      form.reset();
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change the password");
      if (err instanceof AdminError) setFieldErrors(err.fields);
    } finally {
      setBusy(false);
    }
  }

  const fieldError = (name: string) =>
    fieldErrors[name]?.[0] ? (
      <p id={`${name}-error`} className="mt-1.5 text-sm text-red-800">
        {fieldErrors[name][0]}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} className="mt-8 max-w-md space-y-5">
      {error ? (
        <p role="alert" className="rounded-md border border-red-700/40 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </p>
      ) : null}
      {done ? (
        <p role="status" className="rounded-md border border-good/40 bg-green-50 px-4 py-3 text-sm text-green-900">
          Password changed. Any other devices that were signed in have been signed out.
        </p>
      ) : null}
      <div>
        <label htmlFor="currentPassword" className="font-semibold">
          Current password
        </label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          required
          autoComplete="current-password"
          aria-describedby={fieldErrors.currentPassword ? "currentPassword-error" : undefined}
          className={field}
        />
        {fieldError("currentPassword")}
      </div>
      <div>
        <label htmlFor="newPassword" className="font-semibold">
          New password
        </label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          required
          minLength={12}
          maxLength={72}
          autoComplete="new-password"
          aria-describedby={fieldErrors.newPassword ? "newPassword-error" : "newPassword-help"}
          className={field}
        />
        <p id="newPassword-help" className="mt-1.5 text-sm text-muted">
          12 to 72 characters. A few random words joined together works well.
        </p>
        {fieldError("newPassword")}
      </div>
      <div>
        <label htmlFor="confirm" className="font-semibold">
          Repeat the new password
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          required
          autoComplete="new-password"
          aria-describedby={fieldErrors.confirm ? "confirm-error" : undefined}
          className={field}
        />
        {fieldError("confirm")}
      </div>
      <button
        type="submit"
        disabled={busy}
        className="inline-flex min-h-12 items-center justify-center rounded-md bg-ink px-6 py-3 font-semibold text-paper hover:bg-deep disabled:opacity-70"
      >
        {busy ? "Saving" : "Change password"}
      </button>
    </form>
  );
}
