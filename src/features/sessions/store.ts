import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  AskResponse,
  EscalationResult,
  FormType,
  ScenarioId,
  ServiceId,
  Ticket,
} from "@/api/types";
import { assembleValues, formDefinitions, normalizeAnswer } from "@/features/intake/definitions";
import { newId } from "@/lib/format";
import { buildSeedSessions } from "./seed";
import type { Message, Session } from "./types";

/**
 * Session and draft state. Persisted to localStorage so a refresh or a timeout
 * resumes where the user left off. Demo only: sample data, nothing sensitive.
 */
export const SESSIONS_STORAGE_KEY = "magenta-demo-sessions-v1";

interface CreateOptions {
  title?: string;
  question?: string;
  scenario?: ScenarioId;
  serviceId?: ServiceId;
}

interface SessionsState {
  sessions: Record<string, Session>;
  /** Most recently updated first. */
  order: string[];
  seeded: boolean;

  ensureSeeded: () => void;
  resetAll: () => void;
  insertSession: (session: Session) => void;
  createSession: (options?: CreateOptions) => string;
  takePendingQuestion: (
    sessionId: string,
  ) => { question: string; scenario: ScenarioId | null } | null;
  addUserMessage: (sessionId: string, text: string) => void;
  addAnswer: (sessionId: string, question: string, response: AskResponse) => string;
  setFeedback: (sessionId: string, messageId: string, feedback: "helpful" | "not_helpful") => void;
  requestHandoff: (sessionId: string, messageId: string | null) => void;
  startIntake: (sessionId: string, formType: FormType) => void;
  answerIntake: (sessionId: string, raw: string) => void;
  pauseSession: (sessionId: string) => void;
  resumeSession: (sessionId: string) => void;
  updateDraftValues: (sessionId: string, values: Record<string, string>) => void;
  markSubmitFailed: (sessionId: string, message: string) => void;
  markSubmitted: (sessionId: string, ticket: Ticket) => void;
  markEscalated: (sessionId: string, escalation: EscalationResult) => void;
}

const now = () => new Date().toISOString();

const titleFrom = (question: string) =>
  question.length > 60 ? `${question.slice(0, 57).trimEnd()}...` : question;

function userMessage(text: string): Message {
  return { id: newId(), role: "user", kind: "user", text, at: now() };
}

export const useSessions = create<SessionsState>()(
  persist(
    (set, get) => {
      /** Applies a change to one session and moves it to the top of the list. */
      const update = (sessionId: string, change: (session: Session) => Session | null) => {
        const current = get().sessions[sessionId];
        if (!current) return;
        const next = change(current);
        if (!next) return;
        set((state) => ({
          sessions: { ...state.sessions, [sessionId]: { ...next, updatedAt: now() } },
          order: [sessionId, ...state.order.filter((id) => id !== sessionId)],
        }));
      };

      const seed = () => {
        const sessions = buildSeedSessions(Date.now());
        const sorted = [...sessions].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        set({
          sessions: Object.fromEntries(sessions.map((session) => [session.id, session])),
          order: sorted.map((session) => session.id),
          seeded: true,
        });
      };

      return {
        sessions: {},
        order: [],
        seeded: false,

        ensureSeeded: () => {
          if (!get().seeded) seed();
        },

        resetAll: seed,

        insertSession: (session) =>
          set((state) => ({
            sessions: { ...state.sessions, [session.id]: session },
            order: [session.id, ...state.order.filter((id) => id !== session.id)],
          })),

        createSession: (options = {}) => {
          const id = newId();
          const at = now();
          const session: Session = {
            id,
            title:
              options.title ??
              (options.question ? titleFrom(options.question) : "New conversation"),
            serviceId: options.serviceId ?? null,
            status: "active",
            createdAt: at,
            updatedAt: at,
            scenario: options.scenario ?? null,
            pendingQuestion: options.question ?? null,
            messages: [],
            intake: null,
            draft: null,
            escalation: null,
            handoffMessageId: null,
          };
          get().insertSession(session);
          return id;
        },

        takePendingQuestion: (sessionId) => {
          const session = get().sessions[sessionId];
          if (!session?.pendingQuestion) return null;
          const taken = { question: session.pendingQuestion, scenario: session.scenario };
          update(sessionId, (current) => ({ ...current, pendingQuestion: null }));
          return taken;
        },

        addUserMessage: (sessionId, text) =>
          update(sessionId, (session) => ({
            ...session,
            title: session.messages.length === 0 ? titleFrom(text) : session.title,
            messages: [...session.messages, userMessage(text)],
          })),

        addAnswer: (sessionId, question, response) => {
          const id = newId();
          update(sessionId, (session) => ({
            ...session,
            serviceId: session.serviceId ?? response.route.serviceId,
            messages: [
              ...session.messages,
              {
                id,
                role: "assistant",
                kind: "answer",
                question,
                response,
                feedback: null,
                at: now(),
              },
            ],
          }));
          return id;
        },

        setFeedback: (sessionId, messageId, feedback) =>
          update(sessionId, (session) => ({
            ...session,
            messages: session.messages.map((message) =>
              message.id === messageId && message.kind === "answer"
                ? { ...message, feedback }
                : message,
            ),
          })),

        requestHandoff: (sessionId, messageId) =>
          update(sessionId, (session) => ({ ...session, handoffMessageId: messageId })),

        startIntake: (sessionId, formType) =>
          update(sessionId, (session) => {
            if (session.intake || session.draft) return null;
            const definition = formDefinitions[formType];
            const first = definition.steps[0];
            if (!first) return null;
            return {
              ...session,
              title: definition.shortTitle,
              serviceId: formType,
              status: "active",
              intake: { formType, stepIndex: 0, answers: {}, completed: false },
              messages: [
                ...session.messages,
                {
                  id: newId(),
                  role: "assistant",
                  kind: "intake",
                  formType,
                  stepId: first.id,
                  at: now(),
                },
              ],
            };
          }),

        answerIntake: (sessionId, raw) =>
          update(sessionId, (session) => {
            const intake = session.intake;
            if (!intake || intake.completed) return null;
            const definition = formDefinitions[intake.formType];
            const step = definition.steps[intake.stepIndex];
            if (!step) return null;
            const answers = { ...intake.answers, [step.field]: normalizeAnswer(step, raw) };
            const nextIndex = intake.stepIndex + 1;
            const nextStep = definition.steps[nextIndex];
            const messages = [...session.messages, userMessage(raw.trim())];
            if (nextStep) {
              return {
                ...session,
                status: "active",
                intake: { ...intake, answers, stepIndex: nextIndex },
                messages: [
                  ...messages,
                  {
                    id: newId(),
                    role: "assistant",
                    kind: "intake",
                    formType: intake.formType,
                    stepId: nextStep.id,
                    at: now(),
                  },
                ],
              };
            }
            return {
              ...session,
              status: "confirmation_pending",
              intake: { ...intake, answers, stepIndex: nextIndex, completed: true },
              draft: {
                formType: intake.formType,
                values: assembleValues(definition, answers),
                idempotencyKey: newId(),
                submission: "idle",
                attempts: 0,
                lastError: null,
                ticket: null,
              },
              messages: [
                ...messages,
                {
                  id: newId(),
                  role: "assistant",
                  kind: "review",
                  formType: intake.formType,
                  at: now(),
                },
              ],
            };
          }),

        pauseSession: (sessionId) => {
          const session = get().sessions[sessionId];
          if (session?.status !== "active" || !session.intake || session.intake.completed) return;
          set((state) => ({
            sessions: { ...state.sessions, [sessionId]: { ...session, status: "paused" } },
          }));
        },

        resumeSession: (sessionId) => {
          const session = get().sessions[sessionId];
          if (session?.status !== "paused") return;
          set((state) => ({
            sessions: { ...state.sessions, [sessionId]: { ...session, status: "active" } },
          }));
        },

        updateDraftValues: (sessionId, values) => {
          const session = get().sessions[sessionId];
          if (!session?.draft || session.draft.ticket) return;
          set((state) => ({
            sessions: {
              ...state.sessions,
              [sessionId]: { ...session, draft: { ...session.draft!, values } },
            },
          }));
        },

        markSubmitFailed: (sessionId, message) =>
          update(sessionId, (session) =>
            session.draft && !session.draft.ticket
              ? {
                  ...session,
                  draft: {
                    ...session.draft,
                    submission: "failed",
                    attempts: session.draft.attempts + 1,
                    lastError: message,
                  },
                }
              : null,
          ),

        markSubmitted: (sessionId, ticket) =>
          update(sessionId, (session) => {
            // Guard: a session can only ever record one ticket.
            if (!session.draft || session.draft.ticket) return null;
            return {
              ...session,
              status: "submitted",
              draft: {
                ...session.draft,
                submission: "idle",
                attempts: session.draft.attempts + 1,
                lastError: null,
                ticket,
              },
              messages: [
                ...session.messages,
                { id: newId(), role: "assistant", kind: "ticket", ticket, at: now() },
              ],
            };
          }),

        markEscalated: (sessionId, escalation) =>
          update(sessionId, (session) => {
            if (session.escalation) return null;
            return {
              ...session,
              status: session.status === "submitted" ? "submitted" : "escalated",
              escalation,
              messages: [
                ...session.messages,
                { id: newId(), role: "assistant", kind: "escalated", escalation, at: now() },
              ],
            };
          }),
      };
    },
    {
      name: SESSIONS_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        sessions: state.sessions,
        order: state.order,
        seeded: state.seeded,
      }),
    },
  ),
);

/** The half-finished request offered on the home screen, if any. */
export function findResumable(state: Pick<SessionsState, "sessions" | "order">): Session | null {
  for (const id of state.order) {
    const session = state.sessions[id];
    if (!session) continue;
    if (session.status === "confirmation_pending") return session;
    if (session.intake && !session.intake.completed && session.status !== "escalated") {
      return session;
    }
  }
  return null;
}
