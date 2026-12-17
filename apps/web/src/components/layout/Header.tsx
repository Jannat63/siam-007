import Link from "next/link";
import type { SiteSettings } from "@siam/shared";
import { MobileNav } from "./MobileNav";
import { mainNav } from "./nav";

export function Header({ settings }: { settings: SiteSettings }) {
  return (
    <header
      className="sticky top-0 z-50 border-b border-rule bg-paper/90 backdrop-blur"
      style={{ ["--header-h" as string]: "4.25rem" }}
    >
      <div className="wrap flex h-[4.25rem] items-center justify-between gap-6">
        <Link href="/" className="text-xl font-bold tracking-tight" aria-label={`${settings.name}, home`}>
          {settings.name}
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => (
              <li key={item.href} className="group relative">
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center rounded-md px-3.5 text-[0.95rem] font-medium hover:bg-paper-2"
                >
                  {item.label}
                </Link>
                {item.children ? (
                  <div className="invisible absolute left-0 top-full z-50 w-64 pt-2 opacity-0 transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    <ul className="rounded-lg border border-rule bg-paper p-2 shadow-lg shadow-ink/5">
                      {item.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} className="block rounded-md px-3 py-2.5 text-[0.95rem] hover:bg-paper-2">
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={settings.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden min-h-11 items-center rounded-md bg-ink px-5 text-[0.95rem] font-semibold text-paper hover:bg-deep lg:inline-flex"
          >
            Book a call
          </a>
          <MobileNav items={mainNav} bookingUrl={settings.bookingUrl} />
        </div>
      </div>
    </header>
  );
}
