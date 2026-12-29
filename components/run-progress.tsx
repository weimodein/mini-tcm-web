import type { TestRunStatus } from "@/types/test-run";

const labels = ["Queued", "Running", "Result"];

// Bar colors for Queued, Running and Result, for each status
const bars: Record<TestRunStatus, string[]> = {
  queued: ["bg-blue-600", "bg-muted", "bg-muted"],
  running: ["bg-primary", "bg-blue-600", "bg-muted"],
  passed: ["bg-primary", "bg-primary", "bg-green-600"],
  failed: ["bg-primary", "bg-primary", "bg-destructive"],
};

const currentStep: Record<TestRunStatus, number> = {
  queued: 0,
  running: 1,
  passed: 2,
  failed: 2,
};

export function RunProgress({ status }: { status: TestRunStatus }) {
  const current = currentStep[status];

  return (
    <ol aria-label="Run progress" className="grid max-w-md grid-cols-3 gap-2">
      {labels.map((label, step) => (
        <li
          key={label}
          aria-current={step === current ? "step" : undefined}
          className="space-y-2"
        >
          <div className={`h-1.5 rounded-full ${bars[status][step]}`} />
          <p
            className={`text-sm ${step > current ? "text-muted-foreground" : ""}`}
          >
            {label}
          </p>
        </li>
      ))}
    </ol>
  );
}
