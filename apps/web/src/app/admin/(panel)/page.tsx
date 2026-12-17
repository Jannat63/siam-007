import Link from "next/link";
import { serverAdmin } from "@/lib/admin-server";
import { formatDate } from "@/lib/site";

interface Stats {
  newLeads: number;
  totalLeads: number;
  caseStudies: number;
  posts: number;
  testimonials: number;
}

interface Lead {
  id: number;
  name: string;
  email: string;
  service?: string | null;
  source: string;
  createdAt: string;
}

export default async function AdminDashboard() {
  const [stats, leads] = await Promise.all([
    serverAdmin<Stats>("/stats/"),
    serverAdmin<Lead[]>("/leads/?status=NEW"),
  ]);

  const cards = [
    { label: "New leads", value: stats?.newLeads, href: "/admin/leads/" },
    { label: "All leads", value: stats?.totalLeads, href: "/admin/leads/" },
    { label: "Case studies", value: stats?.caseStudies, href: "/admin/case-studies/" },
    { label: "Articles", value: stats?.posts, href: "/admin/posts/" },
    { label: "Testimonials", value: stats?.testimonials, href: "/admin/testimonials/" },
  ];

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl">Dashboard</h1>

      <ul className="mt-8 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="block rounded-lg border border-rule bg-white p-5 hover:border-ink">
              <span className="block text-4xl font-bold">{c.value ?? "-"}</span>
              <span className="mt-1 block text-sm text-muted">{c.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-2xl">New leads</h2>
      {leads && leads.length > 0 ? (
        <ul className="mt-4 divide-y divide-rule rounded-lg border border-rule bg-white">
          {leads.slice(0, 8).map((l) => (
            <li key={l.id} className="flex flex-wrap items-baseline justify-between gap-2 px-5 py-4">
              <span>
                <span className="font-semibold">{l.name}</span>{" "}
                <a href={`mailto:${l.email}`} className="text-muted underline underline-offset-4">
                  {l.email}
                </a>
              </span>
              <span className="text-sm text-muted">
                {l.source === "audit" ? "Free audit" : l.service || "Enquiry"}, {formatDate(l.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-muted">No new leads. New enquiries from the contact and audit forms appear here.</p>
      )}
    </div>
  );
}
