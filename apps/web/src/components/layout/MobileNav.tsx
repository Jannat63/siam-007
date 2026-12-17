"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { NavItem } from "./nav";

export function MobileNav({ items, bookingUrl }: { items: NavItem[]; bookingUrl: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close after navigating
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock page scroll while the menu is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-ink/70 px-4 text-sm font-semibold"
      >
        {open ? "Close" : "Menu"}
      </button>

      {open ? (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 top-[var(--header-h)] bottom-0 z-40 overflow-y-auto bg-paper px-5 pb-10 pt-4"
        >
          <ul className="divide-y divide-rule">
            {items.map((item) => (
              <li key={item.href} className="py-3">
                <Link href={item.href} className="block py-1 text-xl font-semibold">
                  {item.label}
                </Link>
                {item.children ? (
                  <ul className="mt-1 space-y-1 border-l-2 border-rule pl-4">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} className="block py-1.5 text-muted hover:text-ink">
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
          <a
            href={bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-md bg-ink px-6 py-3 font-semibold text-paper"
          >
            Book a call
          </a>
        </div>
      ) : null}
    </div>
  );
}
