import { motion } from "framer-motion";
import { Check, Circle, FileUp, Info, Paperclip } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { FormDefinition } from "@/features/intake/definitions";
import type { IntakeState } from "@/features/sessions/types";
import { cn } from "@/lib/utils";

interface ChecklistPanelProps {
  definition: FormDefinition;
  intake: IntakeState;
}

/** Readiness checklist. Items tick off as the user answers the guided questions. */
export function ChecklistPanel({ definition, intake }: ChecklistPanelProps) {
  const [attached, setAttached] = useState(false);
  const total = definition.steps.length;
  const done = definition.steps.filter((step) => step.field in intake.answers).length;
  const current = intake.completed ? undefined : definition.steps[intake.stepIndex];

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="checklist-heading">
        <div className="flex items-baseline justify-between gap-4">
          <h3 id="checklist-heading" className="text-sm font-semibold">
            Readiness checklist
          </h3>
          <p className="text-[13px] text-muted-foreground tabular-nums">
            {done} of {total} ready
          </p>
        </div>
        <div
          role="progressbar"
          aria-label="Checklist progress"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          className="mt-3 h-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-success transition-[width] duration-200"
            style={{ width: `${(done / total) * 100}%` }}
          />
        </div>
        <ul className="mt-4 space-y-1">
          {definition.steps.map((step) => {
            const complete = step.field in intake.answers;
            const isCurrent = current?.id === step.id;
            return (
              <li
                key={step.id}
                className={cn(
                  "flex items-center gap-3 rounded-md px-2 py-2 text-sm",
                  isCurrent && "bg-muted",
                )}
              >
                {complete ? (
                  <motion.span
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-background"
                  >
                    <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
                  </motion.span>
                ) : (
                  <Circle aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                )}
                <span className={cn("min-w-0 flex-1", !complete && "text-muted-foreground")}>
                  {step.checklistLabel}
                </span>
                <span className="text-xs text-muted-foreground">
                  {complete ? "Done" : isCurrent ? "In progress" : "To do"}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">Based on {definition.sopRef}</p>
      </section>

      {current?.hint || current?.upload ? (
        <section aria-labelledby="guidance-heading" className="rounded-md border bg-card p-4">
          <h3 id="guidance-heading" className="flex items-center gap-2 text-sm font-semibold">
            <Info aria-hidden="true" className="size-4 text-muted-foreground" />
            Document guidance
          </h3>
          {current.hint ? (
            <div className="mt-2 text-sm">
              <p className="font-medium">{current.hint.title}</p>
              <p className="mt-1 text-muted-foreground">{current.hint.body}</p>
            </div>
          ) : null}
          {current.upload ? (
            <div className="mt-4 rounded-md border border-dashed border-input p-4 text-center">
              {attached ? (
                <p className="flex items-center justify-center gap-2 text-sm">
                  <Paperclip aria-hidden="true" className="size-4 text-muted-foreground" />
                  <span>sample-document.pdf attached (mock)</span>
                </p>
              ) : (
                <>
                  <FileUp aria-hidden="true" className="mx-auto size-5 text-muted-foreground" />
                  <p className="mt-2 text-sm font-medium">{current.upload.label}</p>
                </>
              )}
              <p className="mt-1 text-xs text-muted-foreground">
                Upload placeholder. No file is read, stored or sent in this demo.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => setAttached((value) => !value)}
              >
                {attached ? "Remove" : "Attach sample file"}
              </Button>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
