import { ChevronRight, CircleCheck, PanelRight } from "lucide-react";
import { useState } from "react";
import type { Source } from "@/api/types";
import { CertificationBadge } from "@/components/CertificationBadge";
import { ChecklistPanel } from "@/components/ChecklistPanel";
import { FormReviewPanel } from "@/features/form-review/FormReviewPanel";
import { checkFields, countIssues } from "@/features/form-review/schema";
import { formDefinitions } from "@/features/intake/definitions";
import type { Session } from "@/features/sessions/types";
import { useUi } from "@/features/sessions/ui-store";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

type View = "form" | "checklist" | "sources";

const viewLabels: Record<View, string> = {
  form: "Form",
  checklist: "Checklist",
  sources: "Sources",
};

function sessionSources(session: Session): Source[] {
  const seen = new Map<string, Source>();
  for (const message of session.messages) {
    if (message.kind !== "answer") continue;
    for (const source of message.response.sources) seen.set(source.id, source);
  }
  return [...seen.values()];
}

function availableViews(session: Session, sources: Source[]): View[] {
  const views: View[] = [];
  if (session.draft) views.push("form");
  if (session.intake) views.push("checklist");
  if (sources.length > 0) views.push("sources");
  return views;
}

/** A one-line description of the panel, used for the mobile button. */
export function contextSummary(session: Session): string | null {
  const sources = sessionSources(session);
  const [first] = availableViews(session, sources);
  if (first === "form" && session.draft) {
    if (session.draft.ticket) return `Ticket ${session.draft.ticket.ticketRef}`;
    const issues = countIssues(checkFields(session.draft.formType, session.draft.values));
    return issues > 0
      ? `Review form, ${issues} ${issues === 1 ? "field needs" : "fields need"} attention`
      : "Review and confirm form";
  }
  if (first === "checklist" && session.intake) {
    const definition = formDefinitions[session.intake.formType];
    return `Checklist, ${Object.keys(session.intake.answers).length} of ${definition.steps.length} ready`;
  }
  if (first === "sources") return `Sources (${sources.length})`;
  return null;
}

export function ContextPanel({ session }: { session: Session }) {
  const sources = sessionSources(session);
  const views = availableViews(session, sources);
  const defaultView = views[0];
  // The panel follows the conversation state; a manual choice lasts until the state changes.
  const [choice, setChoice] = useState<{ view: View; forDefault: View | undefined } | null>(null);
  const view =
    choice && choice.forDefault === defaultView && views.includes(choice.view)
      ? choice.view
      : defaultView;

  if (!view) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
        <PanelRight aria-hidden="true" className="size-6 text-muted-foreground" />
        <p className="max-w-56 text-sm text-muted-foreground">
          Sources, checklists and form drafts appear here as the conversation moves on.
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {views.length > 1 ? (
        <div role="tablist" aria-label="Context" className="flex gap-1 border-b px-4 pt-3 sm:px-6">
          {views.map((candidate) => (
            <button
              key={candidate}
              type="button"
              role="tab"
              id={`context-tab-${candidate}`}
              aria-selected={candidate === view}
              aria-controls="context-tabpanel"
              onClick={() => setChoice({ view: candidate, forDefault: defaultView })}
              className={cn(
                "-mb-px cursor-pointer border-b-2 px-3 py-2 text-[13px] font-medium transition-colors",
                candidate === view
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {viewLabels[candidate]}
            </button>
          ))}
        </div>
      ) : null}
      <div
        id="context-tabpanel"
        role={views.length > 1 ? "tabpanel" : undefined}
        aria-labelledby={views.length > 1 ? `context-tab-${view}` : undefined}
        className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6"
      >
        {view === "form" ? <FormReviewPanel session={session} /> : null}
        {view === "checklist" && session.intake ? (
          session.intake.completed ? (
            <div className="flex flex-col gap-4">
              <p className="flex items-center gap-2 text-sm font-medium text-success">
                <CircleCheck aria-hidden="true" className="size-4" />
                All questions answered
              </p>
              <ChecklistPanel
                definition={formDefinitions[session.intake.formType]}
                intake={session.intake}
              />
            </div>
          ) : (
            <ChecklistPanel
              definition={formDefinitions[session.intake.formType]}
              intake={session.intake}
            />
          )
        ) : null}
        {view === "sources" ? <SourceList sources={sources} /> : null}
      </div>
    </div>
  );
}

function SourceList({ sources }: { sources: Source[] }) {
  const openSource = useUi((state) => state.openSource);
  return (
    <section aria-labelledby="sources-heading">
      <h3 id="sources-heading" className="text-sm font-semibold">
        Sources in this conversation
      </h3>
      <ul className="mt-4 flex flex-col gap-3">
        {sources.map((source) => (
          <li key={source.id}>
            <button
              type="button"
              onClick={() => openSource(source)}
              className="flex w-full cursor-pointer items-start gap-3 rounded-md border bg-card p-4 text-left transition-colors hover:bg-accent"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{source.title}</span>
                <span className="mt-1 block text-xs text-muted-foreground tabular-nums">
                  {source.sopId}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground tabular-nums">
                  {source.owner} · Reviewed {formatDate(source.reviewDate)}
                </span>
                <span className="mt-2.5 block">
                  <CertificationBadge status={source.certificationStatus} />
                </span>
              </span>
              <ChevronRight
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
