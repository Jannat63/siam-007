import type { ReactNode } from "react";

type Tone = "paper" | "alt" | "dark";

const tones: Record<Tone, string> = {
  paper: "bg-paper",
  alt: "bg-paper-2",
  dark: "bg-deep text-paper on-dark",
};

interface SectionProps {
  id?: string;
  title: string;
  intro?: ReactNode;
  tone?: Tone;
  /** Stack the heading above full-width content instead of a left column */
  stacked?: boolean;
  children: ReactNode;
  className?: string;
}

export function Section({ id, title, intro, tone = "paper", stacked, children, className = "" }: SectionProps) {
  const headingId = id ? `${id}-title` : undefined;
  const head = (
    <div className={stacked ? "max-w-3xl" : "lg:sticky lg:top-28 lg:self-start"}>
      <h2 id={headingId}>{title}</h2>
      {intro ? (
        <div className={`mt-4 ${tone === "dark" ? "text-paper/80" : "text-muted"}`}>{intro}</div>
      ) : null}
    </div>
  );

  return (
    <section id={id} aria-labelledby={headingId} className={`${tones[tone]} py-20 md:py-28 ${className}`}>
      <div className="wrap">
        {stacked ? (
          <>
            {head}
            <div className="mt-12">{children}</div>
          </>
        ) : (
          <div className="grid gap-x-16 gap-y-10 lg:grid-cols-12">
            <div className="lg:col-span-4">{head}</div>
            <div className="lg:col-span-8">{children}</div>
          </div>
        )}
      </div>
    </section>
  );
}
