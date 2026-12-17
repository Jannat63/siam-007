"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminFetch } from "@/lib/admin";

const items = [
  { href: "/admin/", label: "Dashboard" },
  { href: "/admin/leads/", label: "Leads" },
  { href: "/admin/case-studies/", label: "Case studies" },
  { href: "/admin/posts/", label: "Articles" },
  { href: "/admin/testimonials/", label: "Testimonials" },
  { href: "/admin/faqs/", label: "FAQs" },
  { href: "/admin/settings/", label: "Site settings" },
  { href: "/admin/account/", label: "Account" },
];

export function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();

  async function signOut() {
    await adminFetch("/logout", { method: "POST" }).catch(() => undefined);
    window.location.href = "/admin/login/";
  }

  return (
    <aside className="border-b border-rule bg-paper md:w-60 md:shrink-0 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between gap-4 px-5 py-4 md:block">
        <Link href="/" className="text-lg font-bold">
          Siam Samin
        </Link>
        <p className="hidden truncate text-sm text-muted md:mt-1 md:block">{email}</p>
      </div>
      <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 md:block md:space-y-1 md:overflow-visible md:pb-6">
        {items.map((i) => {
          const active = i.href === "/admin/" ? pathname === "/admin/" : pathname.startsWith(i.href);
          return (
            <Link
              key={i.href}
              href={i.href}
              aria-current={active ? "page" : undefined}
              className={`block whitespace-nowrap rounded-md px-3 py-2.5 text-[0.95rem] font-medium ${
                active ? "bg-ink text-paper" : "hover:bg-paper-2"
              }`}
            >
              {i.label}
            </Link>
          );
        })}
        <button type="button" onClick={signOut} className="block w-full whitespace-nowrap rounded-md px-3 py-2.5 text-left text-[0.95rem] font-medium hover:bg-paper-2">
          Sign out
        </button>
      </nav>
    </aside>
  );
}
