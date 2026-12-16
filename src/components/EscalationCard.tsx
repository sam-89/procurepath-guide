import { useMutation } from "@tanstack/react-query";
import { CircleCheck, LoaderCircle, TriangleAlert, UserRound } from "lucide-react";
import { useId, useState } from "react";
import { api } from "@/api";
import type { EscalationReason } from "@/api/types";
import { Button } from "@/components/ui/button";
import { useSessions } from "@/features/sessions/store";
import { useUi } from "@/features/sessions/ui-store";

interface EscalationCardProps {
  sessionId: string;
  defaultSummary: string;
  reason: EscalationReason;
  route: string;
}

/** One-click hand-off to a person, with a pre-filled summary the user can edit. */
export function EscalationCard({ sessionId, defaultSummary, reason, route }: EscalationCardProps) {
  const id = useId();
  const [summary, setSummary] = useState(defaultSummary);
  const escalation = useSessions((state) => state.sessions[sessionId]?.escalation ?? null);
  const markEscalated = useSessions((state) => state.markEscalated);
  const announce = useUi((state) => state.announce);

  const mutation = useMutation({
    mutationFn: () => api.escalate({ sessionId, summary, route, reason }),
    onSuccess: (result) => {
      markEscalated(sessionId, result);
      announce(`Handed to a person. Reference ${result.caseRef}.`);
    },
  });

  if (escalation) {
    return (
      <div className="flex items-start gap-3 rounded-md border bg-surface p-4 text-sm">
        <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
        <p>
          Hand-off sent. Reference{" "}
          <span className="font-semibold tabular-nums">{escalation.caseRef}</span>.
        </p>
      </div>
    );
  }

  return (
    <section aria-labelledby={`${id}-title`} className="rounded-md border bg-surface p-4">
      <h4 id={`${id}-title`} className="flex items-center gap-2 text-sm font-semibold">
        <UserRound aria-hidden="true" className="size-4 text-muted-foreground" />
        Hand this to a person
      </h4>
      <p className="mt-1 text-sm text-muted-foreground">
        MSC Support Desk (sample) will receive the summary below, so you don't have to explain
        again. You can edit it first.
      </p>
      <label htmlFor={`${id}-summary`} className="mt-4 block text-[13px] font-medium">
        Hand-off summary
      </label>
      <textarea
        id={`${id}-summary`}
        value={summary}
        onChange={(event) => setSummary(event.target.value)}
        rows={5}
        disabled={mutation.isPending}
        className="mt-1.5 block w-full resize-y rounded-md border border-input bg-card px-3 py-2 text-sm leading-relaxed"
      />
      {mutation.isError ? (
        <p role="alert" className="mt-3 flex items-start gap-2 text-sm text-danger">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          The hand-off wasn't sent. Your summary is still here. Try again.
        </p>
      ) : null}
      <div className="mt-4">
        <Button
          type="button"
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending || summary.trim() === ""}
        >
          {mutation.isPending ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <UserRound aria-hidden="true" />
          )}
          {mutation.isPending ? "Sending..." : mutation.isError ? "Try again" : "Send to a person"}
        </Button>
      </div>
    </section>
  );
}
