import { services } from "@siam/shared";

export interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
}

const byGroup = (group: string) =>
  services.filter((s) => s.group === group || (group === "seo" && s.group === "growth"));

export const mainNav: NavItem[] = [
  { label: "About", href: "/about/" },
  {
    label: "Services",
    href: "/services/",
    children: [
      ...byGroup("seo").map((s) => ({ label: s.navTitle, href: s.path })),
      { label: "All services", href: "/services/" },
    ],
  },
  {
    label: "AI search",
    href: "/answer-engine-optimization-aeo/",
    children: services.filter((s) => s.group === "ai").map((s) => ({ label: s.navTitle, href: s.path })),
  },
  { label: "Case studies", href: "/case-study/" },
  { label: "Blog", href: "/blog/" },
  { label: "Contact", href: "/contact/" },
];
