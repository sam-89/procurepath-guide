import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FormType } from "@/api/types";
import { formDefinitions } from "./definitions";

interface IntakeQuestionProps {
  formType: FormType;
  stepId: string;
  /** True when this is the question currently waiting for an answer. */
  current: boolean;
  onAnswer: (text: string) => void;
}

/** One SOP-driven question in the guided intake. */
export function IntakeQuestion({ formType, stepId, current, onAnswer }: IntakeQuestionProps) {
  const definition = formDefinitions[formType];
  const index = definition.steps.findIndex((step) => step.id === stepId);
  const step = definition.steps[index];
  if (!step) return null;

  return (
    <article className="rounded-lg border bg-card p-4 sm:p-5">
      <p className="text-xs font-medium text-muted-foreground tabular-nums">
        Step {index + 1} of {definition.steps.length} · {definition.sopRef}
      </p>
      <p className="mt-2 text-[15px] leading-6 font-medium">{step.question}</p>
      {step.hint ? (
        <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>
            <span className="font-medium text-foreground">{step.hint.title}. </span>
            {step.hint.body}
          </span>
        </p>
      ) : null}
      {current ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {step.kind === "choice"
            ? step.options.map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  variant="outline"
                  onClick={() => onAnswer(option.label)}
                >
                  {option.label}
                </Button>
              ))
            : step.suggestions.map((suggestion) => (
                <Button
                  key={suggestion}
                  type="button"
                  variant="outline"
                  onClick={() => onAnswer(suggestion)}
                  className="h-auto min-h-10 max-w-full justify-start py-2 text-left whitespace-normal"
                >
                  <span className="shrink-0 text-muted-foreground">Use sample:</span>
                  <span className="min-w-0">{suggestion}</span>
                </Button>
              ))}
        </div>
      ) : null}
    </article>
  );
}
