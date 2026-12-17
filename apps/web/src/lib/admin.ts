/** Browser-side helpers for the admin screens. Requests go through the web origin (/api rewrite). */

export class AdminError extends Error {
  fields: Record<string, string[]>;
  constructor(message: string, fields: Record<string, string[]> = {}) {
    super(message);
    this.fields = fields;
  }
}

function adminUrl(path: string): string {
  const [p, q] = path.split("?");
  const withSlash = p.endsWith("/") ? p : `${p}/`;
  return `/api/admin${withSlash}${q ? `?${q}` : ""}`;
}

export async function adminFetch<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(adminUrl(path), {
    ...init,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
  });

  if (res.status === 401 && !path.startsWith("/login")) {
    window.location.href = "/admin/login/";
    throw new AdminError("Signed out");
  }
  if (res.status === 204) return undefined as T;

  const body = (await res.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string[]> };
  if (!res.ok) throw new AdminError(body.error ?? "Something went wrong", body.fields);
  return body as T;
}

export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(adminUrl("/upload"), { method: "POST", body: form, credentials: "same-origin" });
  const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !body.url) throw new AdminError(body.error ?? "Upload failed");
  return body.url;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}
