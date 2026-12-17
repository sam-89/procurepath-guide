import { Circle, CircleCheck, CircleDot, Hourglass, ScanSearch } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { TicketStatus, TicketStepState } from "@/api/types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { pillBase, toneClasses, type Tone } from "./tone";

const statusConfig: Record<TicketStatus["status"], { tone: Tone; icon: LucideIcon }> = {
  msc_review_pending: { tone: "warning", icon: Hourglass },
  in_msc_review: { tone: "info", icon: ScanSearch },
};

const stepConfig: Record<TicketStepState, { label: string; icon: LucideIcon; className: string }> =
  {
    done: { label: "Done", icon: CircleCheck, className: "text-success" },
    current: { label: "Now", icon: CircleDot, className: "text-info" },
    upcoming: { label: "Next", icon: Circle, className: "text-muted-foreground" },
  };

/** The current state of a submitted request: status, progress and what happens next. */
export function TicketStatusCard({ status }: { status: TicketStatus }) {
  const { tone, icon: StatusIcon } = statusConfig[status.status];
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <p className="text-lg font-semibold tabular-nums">{status.ticketRef}</p>
          <p className="text-sm text-muted-foreground">{status.requestType}</p>
        </div>
        <span className={cn(pillBase, toneClasses[tone], "px-2 py-1 text-[13px]")}>
          <StatusIcon aria-hidden="true" />
          {status.statusLabel}
        </span>
      </div>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-md border bg-surface p-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs text-muted-foreground">Submitted</dt>
          <dd className="font-medium tabular-nums">{formatDate(status.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Last update</dt>
          <dd className="font-medium tabular-nums">{formatDate(status.updatedAt)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Currently with</dt>
          <dd className="font-medium">{status.assignedTo}</dd>
        </div>
      </dl>

      <section aria-label="Progress">
        <h4 className="text-[13px] font-semibold">Progress</h4>
        <ol className="mt-3 flex flex-col">
          {status.steps.map((step, index) => {
            const { label, icon: StepIcon, className } = stepConfig[step.state];
            const last = index === status.steps.length - 1;
            return (
              <li
                key={step.id}
                aria-current={step.state === "current" ? "step" : undefined}
                className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3"
              >
                <span className="flex flex-col items-center" aria-hidden="true">
                  <StepIcon className={cn("size-4 shrink-0", className)} />
                  {last ? null : <span className="my-1 w-px flex-1 bg-border" />}
                </span>
                <div className={cn("min-w-0", last ? "" : "pb-4")}>
                  <p className="flex flex-wrap items-baseline gap-x-2 text-sm leading-4">
                    <span
                      className={cn(
                        "font-medium",
                        step.state === "upcoming" && "text-muted-foreground",
                      )}
                    >
                      {step.label}
                    </span>
                    <span className={cn("text-xs font-medium", className)}>{label}</span>
                    {step.at && step.state !== "upcoming" ? (
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {formatDate(step.at)}
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{step.note}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-label="What happens next">
        <h4 className="text-[13px] font-semibold">What happens next</h4>
        <p className="mt-1 text-[15px] leading-6">{status.nextStep}</p>
        <p className="mt-1 text-sm text-muted-foreground">{status.expected}.</p>
      </section>
    </div>
  );
}
