import type { Project } from "@/lib/content";

/** "How it works" as an ordered list drawn as a flow (arrows in CSS). Compact: step labels only. */
export function HowItWorks({
  flow,
  label,
  compact = false,
}: {
  flow: NonNullable<Project["howItWorks"]>;
  label: string;
  compact?: boolean;
}) {
  return (
    <>
      <ol className={compact ? "flow-compact" : "flow"} aria-label={label}>
        {flow.steps.map((step) => (
          <li key={step.label}>
            <strong>{step.label}</strong>
            {compact ? null : <span>{step.text}</span>}
          </li>
        ))}
      </ol>
      {flow.note && !compact ? <p className="flow-note">{flow.note}</p> : null}
    </>
  );
}
