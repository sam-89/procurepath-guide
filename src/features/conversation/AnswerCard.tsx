import {
  ArrowRight,
  ChevronRight,
  Clock,
  Database,
  SearchX,
  ShieldX,
  ThumbsDown,
  ThumbsUp,
  UserRound,
} from "lucide-react";
import type { AskResponse } from "@/api/types";
import { CertificationBadge } from "@/components/CertificationBadge";
import { CitationChip } from "@/components/CitationChip";
import { EscalationCard } from "@/components/EscalationCard";
import { Markdown } from "@/components/Markdown";
import { TicketStatusCard } from "@/components/TicketStatusCard";
import { pillBase, toneClasses } from "@/components/tone";
import { Button } from "@/components/ui/button";
import { useSessions } from "@/features/sessions/store";
import type { Message, Session } from "@/features/sessions/types";
import { useUi } from "@/features/sessions/ui-store";
import { formatConfidence, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useStreamedText } from "./useStreamedText";

type AnswerMessage = Extract<Message, { kind: "answer" }>;

interface AnswerCardProps {
  session: Session;
  message: AnswerMessage;
  onAsk: (question: string) => void;
}

function RouteIndicator({ response }: { response: AskResponse }) {
  return (
    <p className="flex min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 text-xs text-muted-foreground">
      <span>Routed to:</span>
      <span className="font-medium">{response.route.domain}</span>
      <ChevronRight aria-hidden="true" className="size-3" />
      <span className="font-medium">{response.route.service}</span>
      <span aria-hidden="true">·</span>
      <span className="tabular-nums">
        {response.intent}, {formatConfidence(response.confidence)} match
      </span>
    </p>
  );
}

function ClosestMatches({
  response,
  onAsk,
}: {
  response: AskResponse;
  onAsk: (question: string) => void;
}) {
  if (response.closestMatches.length === 0) return null;
  return (
    <section aria-label="Closest certified topics">
      <h4 className="text-[13px] font-semibold">Closest certified topics</h4>
      <ul className="mt-2 divide-y rounded-md border">
        {response.closestMatches.map((match) => (
          <li key={match.id}>
            <button
              type="button"
              onClick={() => onAsk(match.question)}
              className="flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors hover:bg-accent"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{match.question}</span>
                <span className="block text-xs text-muted-foreground">{match.service}</span>
              </span>
              <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AnswerCard({ session, message, onAsk }: AnswerCardProps) {
  const { response } = message;
  const streamingId = useUi((state) => state.streamingMessageId);
  const setStreaming = useUi((state) => state.setStreaming);
  const announce = useUi((state) => state.announce);
  const setFeedback = useSessions((state) => state.setFeedback);
  const requestHandoff = useSessions((state) => state.requestHandoff);
  const startIntake = useSessions((state) => state.startIntake);

  const isStreaming = streamingId === message.id && response.kind === "answer";
  const stream = useStreamedText(response.answer ?? "", isStreaming, () => {
    if (useUi.getState().streamingMessageId === message.id) setStreaming(null);
    announce(plainText(response.answer ?? ""));
  });

  const routeLabel = `${response.route.domain} > ${response.route.service}`;
  const handoffOpen = session.handoffMessageId === message.id;
  const canStartIntake = response.nextAction && !session.intake && !session.draft;

  return (
    <article className="rounded-lg border bg-card" aria-label="Assistant answer">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-4 py-2.5 sm:px-5">
        <RouteIndicator response={response} />
        {response.certificationStatus ? (
          <CertificationBadge status={response.certificationStatus} />
        ) : null}
        {response.kind === "status" ? (
          <span className={cn(pillBase, toneClasses.neutral)}>
            <Database aria-hidden="true" />
            Request record, not SOP content
          </span>
        ) : null}
      </header>

      <div className="flex flex-col gap-5 p-4 sm:p-5">
        {response.kind === "answer" ? (
          <>
            <Markdown>{stream.text}</Markdown>

            {stream.done ? (
              <>
                {response.certificationStatus === "review_due" ? (
                  <p className="flex items-start gap-2 rounded-md border border-warning-border bg-warning-subtle p-3 text-sm">
                    <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
                    <span>
                      This content is still certified, but its review is due on{" "}
                      <span className="font-medium tabular-nums">
                        {formatDate(response.sources[0]?.nextReviewDate ?? "")}
                      </span>
                      . Check the source before you rely on details.
                    </span>
                  </p>
                ) : null}

                <section aria-label="Sources" className="flex flex-wrap items-center gap-2">
                  <span className="text-[13px] font-medium text-muted-foreground">Sources</span>
                  {response.sources.map((source, index) => (
                    <CitationChip key={source.id} source={source} index={index} />
                  ))}
                </section>

                {canStartIntake && response.nextAction ? (
                  <div>
                    <Button
                      type="button"
                      onClick={() => {
                        if (response.nextAction)
                          startIntake(session.id, response.nextAction.formType);
                      }}
                    >
                      {response.nextAction.label}
                      <ArrowRight aria-hidden="true" />
                    </Button>
                  </div>
                ) : null}
              </>
            ) : null}
          </>
        ) : response.kind === "status" ? (
          response.ticketStatus ? (
            <>
              <TicketStatusCard status={response.ticketStatus} />
              <p className="text-xs text-muted-foreground">
                Read from {response.ticketStatus.system}. Sample data. The assistant reports the
                status; it cannot change it.
              </p>
            </>
          ) : (
            <div className="flex items-start gap-3">
              <SearchX
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-muted-foreground"
              />
              <div className="min-w-0">
                <h3 className="text-[15px] font-semibold">Request not found</h3>
                <p className="mt-1 text-[15px] leading-6 text-muted-foreground">
                  {response.refusalReason}
                </p>
              </div>
            </div>
          )
        ) : (
          <>
            <div className="flex items-start gap-3">
              {response.kind === "refusal" ? (
                <ShieldX aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-danger" />
              ) : (
                <SearchX
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                />
              )}
              <div className="min-w-0">
                <h3 className="text-[15px] font-semibold">
                  {response.kind === "refusal"
                    ? "No authoritative answer available"
                    : "No certified answer found"}
                </h3>
                <p className="mt-1 text-[15px] leading-6 text-muted-foreground">
                  {response.refusalReason}
                </p>
              </div>
            </div>

            {response.sources.length > 0 ? (
              <section
                aria-label="Source that was not used"
                className="flex flex-wrap items-center gap-2"
              >
                <span className="text-[13px] font-medium text-muted-foreground">
                  Not used as an answer
                </span>
                {response.sources.map((source, index) => (
                  <CitationChip key={source.id} source={source} index={index} />
                ))}
              </section>
            ) : null}

            <EscalationCard
              sessionId={session.id}
              defaultSummary={response.handoffSummary ?? `Employee question: "${message.question}"`}
              reason={response.kind === "refusal" ? "expired_content" : "no_certified_answer"}
              route={routeLabel}
            />

            <ClosestMatches response={response} onAsk={onAsk} />
          </>
        )}

        {response.kind === "status" && handoffOpen ? (
          <EscalationCard
            sessionId={session.id}
            defaultSummary={response.handoffSummary ?? `Employee question: "${message.question}"`}
            reason="user_request"
            route={routeLabel}
          />
        ) : null}

        {response.kind === "answer" && handoffOpen ? (
          <EscalationCard
            sessionId={session.id}
            defaultSummary={[
              `Employee question: "${message.question}"`,
              `Routed to: ${routeLabel}`,
              `Assistant answered from: ${response.sources.map((source) => source.sopId).join(", ")}`,
              "Help needed: the employee asked to talk to a person about this answer.",
            ].join("\n")}
            reason="user_request"
            route={routeLabel}
          />
        ) : null}
      </div>

      {(response.kind === "answer" && stream.done) || response.kind === "status" ? (
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2 sm:px-4">
          <div className="flex items-center gap-1" role="group" aria-label="Was this helpful?">
            <FeedbackButton
              pressed={message.feedback === "helpful"}
              label="Helpful"
              onClick={() => setFeedback(session.id, message.id, "helpful")}
            >
              <ThumbsUp aria-hidden="true" />
            </FeedbackButton>
            <FeedbackButton
              pressed={message.feedback === "not_helpful"}
              label="Not helpful"
              onClick={() => setFeedback(session.id, message.id, "not_helpful")}
            >
              <ThumbsDown aria-hidden="true" />
            </FeedbackButton>
          </div>
          {!session.escalation && !handoffOpen ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => requestHandoff(session.id, message.id)}
            >
              <UserRound aria-hidden="true" />
              Talk to a person
            </Button>
          ) : null}
        </footer>
      ) : null}
    </article>
  );
}

function FeedbackButton({
  pressed,
  label,
  onClick,
  children,
}: {
  pressed: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(pressed && "bg-secondary font-semibold")}
    >
      {children}
      {label}
    </Button>
  );
}

function plainText(markdown: string): string {
  return markdown
    .replace(/[*_#>`]/g, "")
    .replace(/\n+/g, " ")
    .trim();
}
