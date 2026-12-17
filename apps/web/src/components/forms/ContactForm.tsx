"use client";

import { useState, type FormEvent } from "react";

interface ContactFormProps {
  source: "contact" | "audit";
  services: { slug: string; label: string }[];
  whatsappHref: string;
  email: string;
}

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "mt-2 block w-full rounded-md border border-ink/40 bg-white px-4 py-3 text-base placeholder:text-muted/70 focus:border-ink";

export function ContactForm({ source, services, whatsappHref, email }: ContactFormProps) {
  const isAudit = source === "audit";
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState("");
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setFormError("");
    setErrors({});

    const data = new FormData(e.currentTarget);
    const payload = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      phone: String(data.get("phone") ?? ""),
      website: String(data.get("website") ?? ""),
      service: String(data.get("service") ?? ""),
      message: String(data.get("message") ?? ""),
      hp: String(data.get("hp") ?? ""),
      source,
    };

    try {
      const res = await fetch("/api/leads/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setStatus("sent");
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string[]> };
      setErrors(body.fields ?? {});
      setFormError(body.error ?? "Your message could not be sent.");
      setStatus("error");
    } catch {
      setFormError(`Your message could not be sent. Please email ${email} instead.`);
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="rounded-lg border border-rule bg-white p-8">
        <h2 className="text-2xl">Message received</h2>
        <p className="mt-3 text-muted">
          Thanks. I read every message myself and will reply within one working day. If it is urgent, message me on{" "}
          <a href={whatsappHref} className="font-semibold text-ink underline underline-offset-4" target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          .
        </p>
      </div>
    );
  }

  const err = (name: string) => errors[name]?.[0];

  return (
    <form onSubmit={onSubmit} noValidate={false} className="rounded-lg border border-rule bg-white p-6 md:p-8" aria-describedby={formError ? "form-error" : undefined}>
      {formError ? (
        <p id="form-error" role="alert" className="mb-6 rounded-md border border-red-700/40 bg-red-50 px-4 py-3 text-[0.95rem] text-red-900">
          {formError}
        </p>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="font-semibold">
            Your name
          </label>
          <input id="name" name="name" required minLength={2} maxLength={100} autoComplete="name" className={field} aria-invalid={!!err("name")} aria-describedby={err("name") ? "name-err" : undefined} />
          {err("name") ? (
            <p id="name-err" className="mt-1.5 text-sm text-red-800">
              {err("name")}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="email" className="font-semibold">
            Email
          </label>
          <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" className={field} aria-invalid={!!err("email")} aria-describedby={err("email") ? "email-err" : undefined} />
          {err("email") ? (
            <p id="email-err" className="mt-1.5 text-sm text-red-800">
              {err("email")}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="website" className="font-semibold">
            Website{isAudit ? "" : " (optional)"}
          </label>
          <input id="website" name="website" type="text" inputMode="url" required={isAudit} maxLength={300} placeholder="yourbusiness.com" autoComplete="url" className={field} />
        </div>
        <div>
          <label htmlFor="phone" className="font-semibold">
            Phone or WhatsApp (optional)
          </label>
          <input id="phone" name="phone" type="tel" maxLength={40} autoComplete="tel" className={field} />
        </div>
      </div>

      {!isAudit ? (
        <div className="mt-6">
          <label htmlFor="service" className="font-semibold">
            What do you need help with?
          </label>
          <select id="service" name="service" defaultValue="" className={field}>
            <option value="">Not sure yet</option>
            {services.map((s) => (
              <option key={s.slug} value={s.label}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <input type="hidden" name="service" value="Free SEO audit" />
      )}

      <div className="mt-6">
        <label htmlFor="message" className="font-semibold">
          {isAudit ? "What would you like me to look at?" : "Tell me about your business and goals"}
        </label>
        <textarea
          id="message"
          name="message"
          required
          minLength={10}
          maxLength={4000}
          rows={6}
          className={field}
          aria-invalid={!!err("message")}
          aria-describedby={err("message") ? "message-err" : undefined}
        />
        {err("message") ? (
          <p id="message-err" className="mt-1.5 text-sm text-red-800">
            {err("message")}
          </p>
        ) : null}
      </div>

      {/* Honeypot: hidden from people, tempting to bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="hp">Leave this field empty</label>
        <input id="hp" name="hp" tabIndex={-1} autoComplete="off" />
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-8 inline-flex min-h-12 items-center justify-center rounded-md bg-ink px-7 py-3 font-semibold text-paper hover:bg-deep disabled:cursor-wait disabled:opacity-70"
      >
        {status === "sending" ? "Sending" : isAudit ? "Request my free audit" : "Send message"}
      </button>
      <p className="mt-4 text-sm text-muted">I only use your details to reply to this message.</p>
    </form>
  );
}
