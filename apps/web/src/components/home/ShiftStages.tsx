import Link from "next/link";
import { shiftStages } from "@siam/shared";
import { Section } from "@/components/ui/Section";

export function ShiftStages() {
  return (
    <Section
      id="shift"
      tone="dark"
      stacked
      title="Four moments decide whether a customer picks you"
      intro={
        <p className="max-w-2xl">
          Search is no longer ten blue links. People discover, check and decide across Google, Maps and AI
          assistants. I work on each moment.
        </p>
      }
    >
      <ol className="grid gap-x-8 gap-y-12 md:grid-cols-4">
        {shiftStages.map((stage) => (
          <li key={stage.name} className="relative border-t border-paper/30 pt-7">
            <span aria-hidden="true" className="absolute -top-[5px] left-0 size-2.5 rounded-full bg-mark" />
            <h3 className="text-2xl">{stage.name}</h3>
            <p className="mt-3 text-paper/80">{stage.text}</p>
            <p className="mt-5 text-sm text-paper/60">{stage.work}</p>
            <Link
              href={stage.href}
              className="mt-3 inline-block text-sm font-semibold underline decoration-mark decoration-2 underline-offset-[6px] hover:decoration-paper"
            >
              How I work on this
            </Link>
          </li>
        ))}
      </ol>
    </Section>
  );
}
