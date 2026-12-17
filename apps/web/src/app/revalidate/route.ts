import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

function sameSecret(given: string | null, expected: string): boolean {
  if (!given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Called by the API after an admin edit, so changes appear straight away instead of after the
 * 5 minute cache window. Protected by a shared secret; the reverse proxy does not expose it.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ error: "Not configured" }, { status: 404 });
  if (!sameSecret(req.headers.get("x-revalidate-secret"), secret)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  revalidateTag("api");
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, at: new Date().toISOString() });
}
