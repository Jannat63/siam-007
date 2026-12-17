import type { TestimonialDto } from "@siam/shared";
import { Section } from "@/components/ui/Section";

/** Renders nothing until at least one real, published testimonial exists. */
export function Testimonials({ items }: { items: TestimonialDto[] }) {
  if (items.length === 0) return null;
  return (
    <Section id="testimonials" title="What clients say">
      <ul className="grid gap-10 md:grid-cols-2">
        {items.slice(0, 4).map((t) => (
          <li key={t.id ?? t.name}>
            <blockquote className="font-serif text-xl leading-relaxed">“{t.quote}”</blockquote>
            <p className="mt-4 text-[0.95rem]">
              {t.linkedinUrl ? (
                <a href={t.linkedinUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
                  {t.name}
                </a>
              ) : (
                <span className="font-semibold">{t.name}</span>
              )}
              <span className="text-muted">
                , {t.role}
                {t.company ? `, ${t.company}` : ""}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
