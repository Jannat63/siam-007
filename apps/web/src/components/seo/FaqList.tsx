import type { FaqItem } from "@siam/shared";
import { faqSchema } from "@/lib/seo";
import { JsonLd } from "./JsonLd";

/** Accessible accordion (native <details>) that also emits FAQPage structured data. */
export function FaqList({ items }: { items: FaqItem[] }) {
  if (items.length === 0) return null;
  return (
    <>
      <JsonLd data={faqSchema(items)} />
      <div className="border-t border-rule">
        {items.map((f) => (
          <details key={f.question} className="group border-b border-rule py-5">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-lg font-semibold [&::-webkit-details-marker]:hidden">
              <span>{f.question}</span>
              <span aria-hidden="true" className="mt-0.5 text-2xl leading-none transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 max-w-2xl text-muted">{f.answer}</p>
          </details>
        ))}
      </div>
    </>
  );
}
