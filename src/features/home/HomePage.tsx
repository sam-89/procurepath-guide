import { Link, useNavigate } from "@tanstack/react-router";
import { formatDistanceToNowStrict } from "date-fns";
import {
  ArrowRight,
  Building2,
  Compass,
  FileText,
  HandCoins,
  Plane,
  Receipt,
  type LucideIcon,
} from "lucide-react";
import type { ServiceId } from "@/api/types";
import { StatusPill } from "@/components/StatusPill";
import { Composer } from "@/features/conversation/Composer";
import { formDefinitions } from "@/features/intake/definitions";
import { findResumable, useSessions } from "@/features/sessions/store";
import type { Session } from "@/features/sessions/types";
import { seedQuestions } from "@/mocks/fixtures/scenarios";

const tiles: ReadonlyArray<{
  serviceId: ServiceId;
  service: string;
  question: string;
  icon: LucideIcon;
}> = [
  { serviceId: "nspr", service: "NSPR", question: seedQuestions.nspr, icon: HandCoins },
  { serviceId: "po", service: "PO creation", question: seedQuestions.po, icon: FileText },
  {
    serviceId: "vendor",
    service: "Vendor onboarding",
    question: seedQuestions.vendor,
    icon: Building2,
  },
  { serviceId: "travel", service: "Travel & Expense", question: seedQuestions.travel, icon: Plane },
  {
    serviceId: "invoice",
    service: "Invoice & payment",
    question: seedQuestions.invoice,
    icon: Receipt,
  },
  {
    serviceId: "routing",
    service: "MSC navigation",
    question: seedQuestions.routing,
    icon: Compass,
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const createSession = useSessions((state) => state.createSession);
  const resumable = useSessions(findResumable);

  const start = (question: string, serviceId?: ServiceId) => {
    const sessionId = createSession({ question, ...(serviceId ? { serviceId } : {}) });
    void navigate({ to: "/c/$sessionId", params: { sessionId } });
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto flex max-w-4xl flex-col gap-10 px-4 py-10 sm:px-8 sm:py-16">
        <section aria-labelledby="home-title">
          <p className="mb-5 flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
            Your starting point
          </p>
          <h1
            id="home-title"
            className="text-3xl font-semibold tracking-[-0.04em] sm:text-[2.5rem] sm:leading-tight"
          >
            What do you need help with?
          </h1>
          <p className="mt-2 max-w-xl text-[15px] leading-6 text-muted-foreground">
            Ask a procurement or finance question. Answers come only from certified MSC knowledge
            and always show their source, owner and last review date.
          </p>
          <div className="mt-7">
            <Composer
              variant="search"
              onSubmit={(text) => start(text)}
              label="Ask a procurement or finance question"
              placeholder="Ask a question"
            />
            <p className="mt-3 text-xs text-muted-foreground">
              Ask in your own words, or choose a question below.
            </p>
          </div>
        </section>

        {resumable ? <ResumeCard session={resumable} /> : null}

        <section aria-labelledby="common-title">
          <div className="flex items-baseline justify-between gap-4 border-b pb-3">
            <h2 id="common-title" className="text-sm font-semibold">
              Common questions
            </h2>
            <span className="text-xs text-muted-foreground">A few places to begin</span>
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {tiles.map(({ serviceId, service, question, icon: Icon }) => (
              <li key={serviceId}>
                <button
                  type="button"
                  onClick={() => start(question, serviceId)}
                  className="group flex h-full min-h-28 w-full cursor-pointer items-start gap-4 rounded-lg border bg-card p-4 text-left transition-colors hover:border-input hover:bg-accent"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface text-brand-text">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-medium text-muted-foreground">
                      {service}
                    </span>
                    <span className="mt-1 block text-[15px] leading-snug font-medium">
                      {question}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5"
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <p className="border-t pt-6 text-[13px] leading-5 text-muted-foreground">
          The assistant prepares requests for MSC review. It does not approve requests or release
          payments. People keep those decisions.
        </p>
      </div>
    </div>
  );
}

function ResumeCard({ session }: { session: Session }) {
  const intake = session.intake;
  const definition = intake ? formDefinitions[intake.formType] : null;
  const total = definition?.steps.length ?? 1;
  const step = intake && !intake.completed ? Math.min(intake.stepIndex + 1, total) : total;
  const stepTitle = intake && !intake.completed ? definition?.steps[intake.stepIndex]?.title : null;

  return (
    <section
      aria-labelledby="resume-title"
      className="rounded-lg border border-l-[3px] border-l-primary bg-card p-4 sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0 flex-1">
          <h2
            id="resume-title"
            className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
          >
            Resume where you left off
          </h2>
          <p className="mt-1.5 text-base font-semibold break-words">{session.title}</p>
          <div className="mt-2 flex flex-col gap-1.5 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2">
            <span>
              <StatusPill status={session.status} />
            </span>
            <span className="tabular-nums">
              {stepTitle
                ? `Step ${step} of ${total}: ${stepTitle}`
                : "All questions answered. Waiting for your confirmation."}
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="tabular-nums">
              Updated {formatDistanceToNowStrict(new Date(session.updatedAt), { addSuffix: true })}
            </span>
          </div>
        </div>
        <Link
          to="/c/$sessionId"
          params={{ sessionId: session.id }}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Resume
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <div
        role="progressbar"
        aria-label="Request progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={stepTitle ? step - 1 : total}
        className="mt-4 h-1 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-foreground/70"
          style={{ width: `${((stepTitle ? step - 1 : total) / total) * 100}%` }}
        />
      </div>
    </section>
  );
}
