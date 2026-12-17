import { cookies } from "next/headers";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

/** Server-side call to the admin API using the visitor's session cookie. Returns null when not signed in. */
export async function serverAdmin<T>(path: string): Promise<T | null> {
  const jar = await cookies();
  const session = jar.get("siam_admin");
  if (!session) return null;
  try {
    const res = await fetch(`${API_URL}/api/admin${path}`, {
      headers: { cookie: `siam_admin=${session.value}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
