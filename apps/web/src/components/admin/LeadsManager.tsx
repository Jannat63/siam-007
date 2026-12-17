"use client";

import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin";

interface Lead {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  website?: string | null;
  service?: string | null;
  message: string;
  source: string;
  status: "NEW" | "CONTACTED" | "WON" | "LOST";
  createdAt: string;
}

const statuses = ["NEW", "CONTACTED", "WON", "LOST"] as const;
const label: Record<string, string> = { NEW: "New", CONTACTED: "Contacted", WON: "Won", LOST: "Lost" };

export function LeadsManager() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [filter, setFilter] = useState<string>("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setLeads(await adminFetch<Lead[]>(`/leads${filter ? `?status=${filter}` : ""}`));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load leads");
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function setStatus(id: number, status: string) {
    try {
      await adminFetch(`/leads/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update");
    }
  }

  async function remove(id: number) {
    if (!window.confirm("Delete this lead permanently?")) return;
    try {
      await adminFetch(`/leads/${id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete");
    }
  }

  return (
    <div className="max-w-5xl">
      <h1 className="text-3xl">Leads</h1>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {[["", "All"], ...statuses.map((s) => [s, label[s]])].map(([value, text]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
            className={`rounded-md border px-4 py-2 text-sm font-medium ${
              filter === value ? "border-ink bg-ink text-paper" : "border-ink/30 bg-white hover:border-ink"
            }`}
          >
            {text}
          </button>
        ))}
      </div>

      {error ? (
        <p role="alert" className="mt-6 rounded-md border border-red-700/40 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </p>
      ) : null}

      {leads === null ? (
        <p className="mt-8 text-muted">Loading</p>
      ) : leads.length === 0 ? (
        <p className="mt-8 text-muted">No leads here yet.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {leads.map((l) => (
            <li key={l.id} className="rounded-lg border border-rule bg-white">
              <details>
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="font-semibold">{l.name}</span>
                    <span className="ml-2 text-sm text-muted">
                      {l.source === "audit" ? "Free audit" : l.service || "Enquiry"}
                    </span>
                  </span>
                  <span className="flex items-center gap-3 text-sm text-muted">
                    {new Date(l.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                    <span className="rounded bg-paper-2 px-2 py-0.5 font-medium text-ink">{label[l.status]}</span>
                  </span>
                </summary>
                <div className="border-t border-rule px-5 py-4">
                  <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="inline font-semibold">Email: </dt>
                      <dd className="inline">
                        <a href={`mailto:${l.email}`} className="underline underline-offset-4">
                          {l.email}
                        </a>
                      </dd>
                    </div>
                    {l.phone ? (
                      <div>
                        <dt className="inline font-semibold">Phone: </dt>
                        <dd className="inline">{l.phone}</dd>
                      </div>
                    ) : null}
                    {l.website ? (
                      <div>
                        <dt className="inline font-semibold">Website: </dt>
                        <dd className="inline">{l.website}</dd>
                      </div>
                    ) : null}
                  </dl>
                  <p className="mt-4 whitespace-pre-wrap">{l.message}</p>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <label className="text-sm font-semibold" htmlFor={`status-${l.id}`}>
                      Status
                    </label>
                    <select
                      id={`status-${l.id}`}
                      value={l.status}
                      onChange={(e) => setStatus(l.id, e.target.value)}
                      className="rounded-md border border-ink/40 bg-white px-3 py-2 text-sm"
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s}>
                          {label[s]}
                        </option>
                      ))}
                    </select>
                    <button type="button" onClick={() => remove(l.id)} className="ml-auto text-sm font-semibold text-red-800 underline underline-offset-4">
                      Delete lead
                    </button>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
