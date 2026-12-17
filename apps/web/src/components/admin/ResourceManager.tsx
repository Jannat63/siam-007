"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AdminError, adminFetch, slugify, uploadImage } from "@/lib/admin";
import { resources, type Field, type ResourceConfig } from "./resources";

type Row = Record<string, unknown> & { id: number };
type Values = Record<string, string | boolean>;

const input = "mt-2 block w-full rounded-md border border-ink/40 bg-white px-4 py-2.5 focus:border-ink";

function initialValues(cfg: ResourceConfig, row: Row | null): Values {
  const v: Values = {};
  for (const f of cfg.fields) {
    const raw = row?.[f.name];
    switch (f.type) {
      case "checkbox":
        v[f.name] = Boolean(raw);
        break;
      case "tags":
        v[f.name] = Array.isArray(raw) ? raw.join(", ") : "";
        break;
      case "json":
        v[f.name] = JSON.stringify(raw ?? [], null, 2);
        break;
      case "number":
        v[f.name] = raw === null || raw === undefined ? (f.name === "order" && !row ? "0" : "") : String(raw);
        break;
      default:
        v[f.name] = raw === null || raw === undefined ? (f.name === "page" && !row ? "home" : "") : String(raw);
    }
  }
  return v;
}

function cell(key: string, value: unknown): string {
  if (typeof value === "boolean") return value ? "Published" : "Draft";
  if (value === null || value === undefined || value === "") return "-";
  if (key.endsWith("At") && typeof value === "string") {
    return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  const s = String(value);
  return s.length > 70 ? `${s.slice(0, 70)}...` : s;
}

export function ResourceManager({ resource }: { resource: string }) {
  const cfg = resources[resource];
  const [rows, setRows] = useState<Row[] | null>(null);
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setRows(await adminFetch<Row[]>(cfg.path));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load");
    }
  }, [cfg.path]);

  useEffect(() => {
    void load();
  }, [load]);

  if (editing) {
    return (
      <ResourceForm
        cfg={cfg}
        row={editing === "new" ? null : editing}
        onCancel={() => setEditing(null)}
        onSaved={async () => {
          setEditing(null);
          await load();
        }}
      />
    );
  }

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">{cfg.title}</h1>
        <button type="button" onClick={() => setEditing("new")} className="inline-flex min-h-11 items-center rounded-md bg-ink px-5 font-semibold text-paper hover:bg-deep">
          Add {cfg.singular}
        </button>
      </div>

      {error ? (
        <p role="alert" className="mt-6 rounded-md border border-red-700/40 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </p>
      ) : null}

      {rows === null ? (
        <p className="mt-8 text-muted">Loading</p>
      ) : rows.length === 0 ? (
        <p className="mt-8 text-muted">Nothing here yet. Use “Add {cfg.singular}” to create the first one.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-lg border border-rule bg-white">
          <table className="w-full text-left text-[0.95rem]">
            <thead className="border-b border-rule text-sm text-muted">
              <tr>
                {cfg.columns.map((c) => (
                  <th key={c.key} scope="col" className="px-5 py-3 font-semibold">
                    {c.label}
                  </th>
                ))}
                <th scope="col" className="px-5 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {rows.map((r) => (
                <tr key={r.id}>
                  {cfg.columns.map((c) => (
                    <td key={c.key} className="px-5 py-3.5">
                      {cell(c.key, r[c.key])}
                    </td>
                  ))}
                  <td className="px-5 py-3.5 text-right">
                    <button type="button" onClick={() => setEditing(r)} className="font-semibold underline underline-offset-4">
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ResourceForm({
  cfg,
  row,
  onCancel,
  onSaved,
}: {
  cfg: ResourceConfig;
  row: Row | null;
  onCancel: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [values, setValues] = useState<Values>(() => initialValues(cfg, row));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (name: string, value: string | boolean) => setValues((v) => ({ ...v, [name]: value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFieldErrors({});

    const payload: Record<string, unknown> = {};
    for (const f of cfg.fields) {
      const v = values[f.name];
      switch (f.type) {
        case "checkbox":
          payload[f.name] = Boolean(v);
          break;
        case "number": {
          const s = String(v).trim();
          payload[f.name] = s === "" ? (f.nullable ? null : 0) : Number(s);
          break;
        }
        case "tags":
          payload[f.name] = String(v)
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);
          break;
        case "json":
          try {
            payload[f.name] = JSON.parse(String(v) || "[]");
          } catch {
            setFieldErrors({ [f.name]: ["This is not valid JSON. Check commas, quotes and brackets."] });
            setBusy(false);
            return;
          }
          break;
        default: {
          const s = String(v).trim();
          payload[f.name] = s === "" ? (f.nullable ? null : "") : s;
        }
      }
    }
    if (cfg.slugFrom && !payload.slug && typeof payload[cfg.slugFrom] === "string") {
      payload.slug = slugify(payload[cfg.slugFrom] as string);
    }

    try {
      await adminFetch(row ? `${cfg.path}/${row.id}` : cfg.path, {
        method: row ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      await onSaved();
    } catch (err) {
      if (err instanceof AdminError) {
        setFieldErrors(err.fields);
        setError(err.message);
      } else {
        setError("Could not save");
      }
      setBusy(false);
    }
  }

  async function remove() {
    if (!row || !window.confirm(`Delete this ${cfg.singular} permanently?`)) return;
    try {
      await adminFetch(`${cfg.path}/${row.id}`, { method: "DELETE" });
      await onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete");
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl">
      <h1 className="text-3xl">{row ? `Edit ${cfg.singular}` : `New ${cfg.singular}`}</h1>

      {error ? (
        <p role="alert" className="mt-6 rounded-md border border-red-700/40 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </p>
      ) : null}

      <div className="mt-8 space-y-6">
        {cfg.fields.map((f) => (
          <FieldControl key={f.name} field={f} value={values[f.name]} errors={fieldErrors[f.name]} onChange={(v) => set(f.name, v)} />
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className="inline-flex min-h-12 items-center rounded-md bg-ink px-7 font-semibold text-paper hover:bg-deep disabled:opacity-70">
          {busy ? "Saving" : "Save"}
        </button>
        <button type="button" onClick={onCancel} className="inline-flex min-h-12 items-center rounded-md border border-ink/60 px-6 font-semibold hover:bg-white">
          Cancel
        </button>
        {row ? (
          <button type="button" onClick={remove} className="ml-auto font-semibold text-red-800 underline underline-offset-4">
            Delete
          </button>
        ) : null}
      </div>
    </form>
  );
}

function FieldControl({
  field,
  value,
  errors,
  onChange,
}: {
  field: Field;
  value: string | boolean;
  errors?: string[];
  onChange: (v: string | boolean) => void;
}) {
  const id = `f-${field.name}`;
  const helpId = field.help ? `${id}-help` : undefined;
  const errId = errors?.length ? `${id}-err` : undefined;
  const describedBy = [helpId, errId].filter(Boolean).join(" ") || undefined;

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  if (field.type === "checkbox") {
    return (
      <div>
        <label className="flex items-center gap-3 font-semibold">
          <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="size-5" aria-describedby={describedBy} />
          {field.label}
        </label>
        {field.help ? (
          <p id={helpId} className="mt-1.5 text-sm text-muted">
            {field.help}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      <label htmlFor={id} className="font-semibold">
        {field.label}
      </label>

      {field.type === "textarea" || field.type === "json" ? (
        <textarea
          id={id}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          rows={field.rows ?? 4}
          spellCheck={field.type !== "json"}
          className={`${input} ${field.type === "json" ? "font-mono text-sm" : ""}`}
          aria-describedby={describedBy}
          aria-invalid={!!errId}
        />
      ) : (
        <input
          id={id}
          type={field.type === "number" ? "number" : "text"}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className={input}
          aria-describedby={describedBy}
          aria-invalid={!!errId}
        />
      )}

      {field.type === "image" ? (
        <div className="mt-3 flex flex-wrap items-center gap-4">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={String(value)} alt="" className="h-16 w-auto rounded border border-rule" />
          ) : null}
          <label className="inline-flex min-h-10 cursor-pointer items-center rounded-md border border-ink/50 bg-white px-4 text-sm font-semibold hover:border-ink">
            {uploading ? "Uploading" : "Upload image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              disabled={uploading}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setUploading(true);
                setUploadError("");
                try {
                  onChange(await uploadImage(file));
                } catch (err) {
                  setUploadError(err instanceof Error ? err.message : "Upload failed");
                } finally {
                  setUploading(false);
                }
              }}
            />
          </label>
          {uploadError ? <span className="text-sm text-red-800">{uploadError}</span> : null}
        </div>
      ) : null}

      {field.help ? (
        <p id={helpId} className="mt-1.5 text-sm text-muted">
          {field.help}
        </p>
      ) : null}
      {errId ? (
        <p id={errId} className="mt-1.5 text-sm text-red-800">
          {errors?.join(" ")}
        </p>
      ) : null}
    </div>
  );
}
