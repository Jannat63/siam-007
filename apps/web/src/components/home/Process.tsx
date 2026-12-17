import { processSteps } from "@siam/shared";
import { Section } from "@/components/ui/Section";

export function Process() {
  return (
    <Section
      id="process"
      title="How we work together"
      intro="A clear process, so you always know what is being done, why it matters and what comes next."
    >
      <ol className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
        {processSteps.map((step, i) => (
          <li key={step.title} className="border-t border-ink pt-5">
            <span className="text-sm font-semibold text-muted">Step {i + 1}</span>
            <h3 className="mt-1 text-xl">{step.title}</h3>
            <p className="mt-2 text-muted">{step.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
