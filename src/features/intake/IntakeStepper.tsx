import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { IntakeState } from "@/features/sessions/types";
import { cn } from "@/lib/utils";
import { formDefinitions } from "./definitions";

/** Step indicator shown above the conversation during guided intake. */
export function IntakeStepper({ intake, onPause }: { intake: IntakeState; onPause: () => void }) {
  const definition = formDefinitions[intake.formType];
  const total = definition.steps.length;
  const current = Math.min(intake.stepIndex + 1, total);

  return (
    <div className="border-b bg-surface px-4 py-3 sm:px-6">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold">
            {definition.shortTitle}
            <span className="font-normal text-muted-foreground tabular-nums">
              {" "}
              · Step {current} of {total}
            </span>
          </p>
          <ol className="mt-2 flex items-center gap-1.5" aria-label="Request steps">
            {definition.steps.map((step, index) => {
              const done = index < intake.stepIndex;
              const active = index === intake.stepIndex;
              return (
                <li
                  key={step.id}
                  aria-current={active ? "step" : undefined}
                  className="flex items-center gap-1.5"
                >
                  <span
                    className={cn(
                      "flex h-6 items-center gap-1 rounded-full border px-2 text-xs font-medium tabular-nums",
                      done && "border-success-border bg-success-subtle text-success",
                      active && "border-foreground bg-foreground text-background",
                      !done && !active && "text-muted-foreground",
                    )}
                  >
                    {done ? (
                      <Check aria-hidden="true" className="size-3" strokeWidth={3} />
                    ) : (
                      index + 1
                    )}
                    <span className={cn(active ? "inline" : "hidden md:inline")}>{step.title}</span>
                    <span className="sr-only">
                      {done ? " (done)" : active ? " (current step)" : " (to do)"}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onPause} className="shrink-0">
          Save and finish later
        </Button>
      </div>
    </div>
  );
}
