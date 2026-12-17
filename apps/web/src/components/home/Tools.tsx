import { tools } from "@siam/shared";
import { Section } from "@/components/ui/Section";

export function Tools() {
  return (
    <Section id="tools" tone="alt" title="Tools behind the work" intro="Data from the platforms Google and your customers use, not guesses.">
      <ul className="flex flex-wrap gap-2.5">
        {tools.map((t) => (
          <li key={t} className="rounded-md border border-rule bg-white px-4 py-2 text-[0.95rem] font-medium">
            {t}
          </li>
        ))}
      </ul>
    </Section>
  );
}
