import { useMutation, useMutationState } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ChevronUp,
  CircleCheck,
  ClipboardCheck,
  Copy,
  ListChecks,
  MessageSquareOff,
  RotateCw,
  TriangleAlert,
  UserRound,
  WifiOff,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/api";
import type { ScenarioId } from "@/api/types";
import { NO_APPROVAL_NOTE } from "@/components/FormReview";
import { StatusPill } from "@/components/StatusPill";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { formDefinitions } from "@/features/intake/definitions";
import { IntakeQuestion } from "@/features/intake/IntakeQuestion";
import { IntakeStepper } from "@/features/intake/IntakeStepper";
import { useIsWide, useOpenInOtherTab } from "@/features/sessions/hooks";
import { useSessions } from "@/features/sessions/store";
import type { Message, Session } from "@/features/sessions/types";
import { useUi } from "@/features/sessions/ui-store";
import { formatDate } from "@/lib/format";
import { statusQuestion } from "./status";
import { AnswerCard } from "./AnswerCard";
import { Composer } from "./Composer";
import { ContextPanel, contextSummary } from "./ContextPanel";

interface AskVariables {
  question: string;
  scenario: ScenarioId | null;
}

export function ConversationPage({ sessionId }: { sessionId: string }) {
  const session = useSessions((state) => state.sessions[sessionId]);
  const seeded = useSessions((state) => state.seeded);

  if (!session) {
    return seeded ? <MissingSession /> : null;
  }
  return <Conversation key={session.id} session={session} />;
}

function MissingSession() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <MessageSquareOff aria-hidden="true" className="size-8 text-muted-foreground" />
      <div>
        <h1 className="text-lg font-semibold">This conversation isn't available</h1>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          It may have been cleared when the demo data was reset, or it was started in a different
          browser.
        </p>
      </div>
      <Button asChild>
        <Link to="/assistant">Start a new conversation</Link>
      </Button>
    </div>
  );
}

function Conversation({ session }: { session: Session }) {
  const sessionId = session.id;
  const addUserMessage = useSessions((state) => state.addUserMessage);
  const addAnswer = useSessions((state) => state.addAnswer);
  const answerIntake = useSessions((state) => state.answerIntake);
  const pauseSession = useSessions((state) => state.pauseSession);
  const setStreaming = useUi((state) => state.setStreaming);
  const announce = useUi((state) => state.announce);
  const otherTab = useOpenInOtherTab(sessionId);
  const wide = useIsWide();
  const [sheetOpen, setSheetOpen] = useState(false);
  // Lets the assistant resolve "my request" to the one raised in this conversation.
  const ticketRef = session.draft?.ticket?.ticketRef;

  const ask = useMutation({
    mutationKey: ["ask", sessionId],
    mutationFn: ({ question, scenario }: AskVariables) =>
      api.askQuestion({
        sessionId,
        question,
        ...(scenario ? { scenario } : {}),
        ...(ticketRef ? { ticketRef } : {}),
      }),
    onSuccess: (response, { question }) => {
      const id = addAnswer(sessionId, question, response);
      if (response.kind === "answer") setStreaming(id);
      else if (response.ticketStatus) {
        const { ticketRef: ref, statusLabel, nextStep } = response.ticketStatus;
        announce(`${ref}: ${statusLabel}. ${nextStep}`);
      } else announce(response.refusalReason ?? "No certified answer is available.");
    },
  });
  // Read the request state from the mutation cache, so it stays correct when this
  // screen is left and reopened while a question is still in flight.
  const latestAsk = useMutationState({
    filters: { mutationKey: ["ask", sessionId] },
    select: (mutation) => mutation.state,
  }).at(-1);
  const asking = latestAsk?.status === "pending";
  const askFailed = latestAsk?.status === "error";
  const failedVariables = askFailed ? (latestAsk.variables as AskVariables | undefined) : undefined;
  const { mutate } = ask;

  const send = useCallback(
    (question: string, scenario: ScenarioId | null = null) => {
      addUserMessage(sessionId, question);
      mutate({ question, scenario });
    },
    [addUserMessage, mutate, sessionId],
  );

  // Resume on open, pause an unfinished intake on leave, and ask any queued question.
  useEffect(() => {
    const store = useSessions.getState();
    store.resumeSession(sessionId);
    const pending = store.takePendingQuestion(sessionId);
    if (pending) send(pending.question, pending.scenario);
    return () => useSessions.getState().pauseSession(sessionId);
  }, [sessionId, send]);

  const intake = session.intake && !session.intake.completed ? session.intake : null;
  const currentStep = intake ? formDefinitions[intake.formType].steps[intake.stepIndex] : undefined;
  const lastIntakeId = [...session.messages].reverse().find((m) => m.kind === "intake")?.id;

  const handleComposer = (text: string) => {
    if (intake) answerIntake(sessionId, text);
    else send(text);
  };

  // Keep the newest content in view unless the user has scrolled up.
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  useEffect(() => {
    const container = scroller.current;
    const inner = content.current;
    if (!container || !inner || typeof ResizeObserver === "undefined") return;
    const toBottom = () => {
      if (stick.current) container.scrollTop = container.scrollHeight;
    };
    const observer = new ResizeObserver(toBottom);
    observer.observe(inner);
    toBottom();
    return () => observer.disconnect();
  }, []);

  const initialIds = useRef(new Set(session.messages.map((message) => message.id)));
  const summary = contextSummary(session);
  const offline =
    askFailed && latestAsk.error instanceof ApiError && latestAsk.error.code === "offline";

  return (
    <div className="flex h-full min-h-0">
      <section className="flex min-w-0 flex-1 flex-col" aria-label="Conversation">
        <header className="flex items-center justify-between gap-3 border-b px-4 py-3 sm:px-6">
          <h1 className="min-w-0 truncate text-[15px] font-semibold">{session.title}</h1>
          <StatusPill status={session.status} />
        </header>

        {otherTab ? (
          <p
            role="status"
            className="flex items-start gap-2 border-b border-warning-border bg-warning-subtle px-4 py-2.5 text-sm sm:px-6"
          >
            <Copy aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
            <span>
              This session is open in another tab. Changes made there appear here automatically. Use
              one tab to avoid confusion.
            </span>
          </p>
        ) : null}

        {intake ? <IntakeStepper intake={intake} onPause={() => pauseSession(sessionId)} /> : null}

        <div
          ref={scroller}
          onScroll={(event) => {
            const element = event.currentTarget;
            stick.current = element.scrollHeight - element.scrollTop - element.clientHeight < 96;
          }}
          className="min-h-0 flex-1 overflow-y-auto"
        >
          <div ref={content} className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6 sm:px-6">
            {session.messages.length === 0 && !asking ? (
              <p className="py-16 text-center text-sm text-muted-foreground">
                Ask a procurement or finance question to get started.
              </p>
            ) : null}

            {session.messages.map((message) => (
              <motion.div
                key={message.id}
                initial={initialIds.current.has(message.id) ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <MessageView
                  session={session}
                  message={message}
                  isCurrentIntake={Boolean(intake) && message.id === lastIntakeId}
                  onAsk={send}
                  asking={asking}
                  onAnswerIntake={(text) => answerIntake(sessionId, text)}
                  onOpenPanel={wide ? null : () => setSheetOpen(true)}
                />
              </motion.div>
            ))}

            {session.status === "paused" && intake ? (
              <p
                role="status"
                className="rounded-md border bg-surface p-3 text-sm text-muted-foreground"
              >
                Saved. This request is paused at step {intake.stepIndex + 1}. Answer the question
                above to continue, or come back later from the home screen.
              </p>
            ) : null}

            {asking ? (
              <div
                role="status"
                className="flex items-center gap-3 rounded-lg border bg-card px-4 py-3 text-sm text-muted-foreground"
              >
                <span className="flex gap-1" aria-hidden="true">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className="size-1.5 animate-pulse rounded-full bg-muted-foreground"
                      style={{ animationDelay: `${dot * 160}ms` }}
                    />
                  ))}
                </span>
                Searching certified knowledge...
              </div>
            ) : null}

            {askFailed ? (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger-border bg-danger-subtle px-4 py-3 text-sm"
              >
                <p className="flex min-w-0 items-start gap-2">
                  {offline ? (
                    <WifiOff aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-danger" />
                  ) : (
                    <TriangleAlert
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-danger"
                    />
                  )}
                  <span>
                    {offline
                      ? "You're offline, so your question wasn't sent. It is still here."
                      : "The assistant couldn't be reached. Your question is still here."}
                  </span>
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => failedVariables && mutate(failedVariables)}
                >
                  <RotateCw aria-hidden="true" />
                  Try again
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        <div className="border-t bg-background px-4 pt-3 pb-3 sm:px-6">
          <div className="mx-auto flex max-w-3xl flex-col gap-2">
            {!wide && summary ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setSheetOpen(true)}
                className="h-auto min-h-10 justify-between py-2 text-left whitespace-normal"
              >
                <span className="min-w-0">{summary}</span>
                <ChevronUp aria-hidden="true" />
              </Button>
            ) : null}
            <Composer
              onSubmit={handleComposer}
              disabled={asking}
              label={currentStep ? currentStep.question : "Ask a question"}
              placeholder={currentStep ? currentStep.placeholder : "Ask a follow-up question"}
            />
            <p className="text-center text-xs text-muted-foreground">{NO_APPROVAL_NOTE}</p>
          </div>
        </div>
      </section>

      {wide ? (
        <aside
          aria-label="Context: sources, checklist and form"
          className="flex w-[25rem] shrink-0 flex-col border-l bg-surface"
        >
          <ContextPanel session={session} />
        </aside>
      ) : (
        <Drawer open={sheetOpen} onOpenChange={setSheetOpen} shouldScaleBackground={false}>
          <DrawerContent className="max-h-[88dvh]">
            <DrawerHeader className="sr-only">
              <DrawerTitle>Context</DrawerTitle>
              <DrawerDescription>
                Sources, checklist and form for this conversation.
              </DrawerDescription>
            </DrawerHeader>
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
              <ContextPanel session={session} />
            </div>
          </DrawerContent>
        </Drawer>
      )}
    </div>
  );
}

interface MessageViewProps {
  session: Session;
  message: Message;
  isCurrentIntake: boolean;
  onAsk: (question: string) => void;
  asking: boolean;
  onAnswerIntake: (text: string) => void;
  onOpenPanel: (() => void) | null;
}

function MessageView({
  session,
  message,
  isCurrentIntake,
  onAsk,
  asking,
  onAnswerIntake,
  onOpenPanel,
}: MessageViewProps) {
  switch (message.kind) {
    case "user":
      return (
        <div className="flex justify-end">
          <p className="max-w-[85%] rounded-lg bg-secondary px-4 py-2.5 text-[15px] leading-6 break-words whitespace-pre-wrap">
            <span className="sr-only">You: </span>
            {message.text}
          </p>
        </div>
      );
    case "answer":
      return <AnswerCard session={session} message={message} onAsk={onAsk} />;
    case "intake":
      return (
        <IntakeQuestion
          formType={message.formType}
          stepId={message.stepId}
          current={isCurrentIntake}
          onAnswer={onAnswerIntake}
        />
      );
    case "review":
      return (
        <article className="rounded-lg border bg-card p-4 sm:p-5">
          <p className="flex items-center gap-2 text-[15px] font-semibold">
            <ClipboardCheck aria-hidden="true" className="size-4 text-muted-foreground" />
            Your {formDefinitions[message.formType].title} is ready to review
          </p>
          <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
            I filled in the form from your answers. Review and confirm. Nothing is submitted until
            you confirm.
          </p>
          {onOpenPanel && !session.draft?.ticket ? (
            <Button type="button" className="mt-4" onClick={onOpenPanel}>
              Open the form
            </Button>
          ) : null}
        </article>
      );
    case "ticket":
      return (
        <article className="rounded-lg border border-success-border bg-success-subtle p-4 sm:p-5">
          <p className="flex items-center gap-2 text-[15px] font-semibold">
            <CircleCheck aria-hidden="true" className="size-4 text-success" />
            Ticket created
          </p>
          <p className="mt-2 text-[15px] leading-6">
            <span className="font-semibold tabular-nums">{message.ticket.ticketRef}</span> was
            created in {message.ticket.system} on{" "}
            <span className="tabular-nums">{formatDate(message.ticket.createdAt)}</span>. Status:{" "}
            {message.ticket.statusLabel}.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            MSC reviews the request and decides. {NO_APPROVAL_NOTE}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4"
            disabled={asking}
            onClick={() => onAsk(statusQuestion(message.ticket.ticketRef))}
          >
            <ListChecks aria-hidden="true" />
            Check status
          </Button>
        </article>
      );
    case "escalated":
      return (
        <article className="rounded-lg border bg-card p-4 sm:p-5">
          <p className="flex items-center gap-2 text-[15px] font-semibold">
            <UserRound aria-hidden="true" className="size-4 text-muted-foreground" />
            Handed to a person
          </p>
          <p className="mt-2 text-[15px] leading-6">
            Reference{" "}
            <span className="font-semibold tabular-nums">{message.escalation.caseRef}</span> is with{" "}
            {message.escalation.queue}. Expected response:{" "}
            {message.escalation.expectedResponse.toLowerCase()}.
          </p>
        </article>
      );
  }
}
