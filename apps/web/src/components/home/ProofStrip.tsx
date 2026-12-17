import type { Stat } from "@siam/shared";

export function ProofStrip({ stats }: { stats: Stat[] }) {
  if (stats.length === 0) return null;
  return (
    <section aria-label="Results at a glance" className="border-y border-rule bg-paper-2">
      <div className="wrap">
        <dl className="grid divide-rule sm:grid-cols-3 sm:divide-x">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col py-8 sm:px-8 sm:first:pl-0 sm:last:pr-0">
              <dt className="order-2 mt-1 text-[0.95rem] font-medium">{s.label}</dt>
              <dd className="order-1 text-5xl font-bold tracking-tight md:text-6xl">{s.value}</dd>
              {s.note ? <dd className="order-3 mt-1 text-sm text-muted">{s.note}</dd> : null}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
