import type {
  AskResponse,
  EscalationResult,
  FormType,
  ScenarioId,
  ServiceId,
  Ticket,
} from "@/api/types";

export type SessionStatus =
  | "active"
  | "paused"
  | "confirmation_pending"
  | "submitted"
  | "escalated";

interface Base {
  id: string;
  at: string;
}

export type Message =
  | (Base & { role: "user"; kind: "user"; text: string })
  | (Base & {
      role: "assistant";
      kind: "answer";
      question: string;
      response: AskResponse;
      feedback: "helpful" | "not_helpful" | null;
    })
  | (Base & { role: "assistant"; kind: "intake"; formType: FormType; stepId: string })
  | (Base & { role: "assistant"; kind: "review"; formType: FormType })
  | (Base & { role: "assistant"; kind: "ticket"; ticket: Ticket })
  | (Base & { role: "assistant"; kind: "escalated"; escalation: EscalationResult });

export interface IntakeState {
  formType: FormType;
  stepIndex: number;
  answers: Record<string, string>;
  completed: boolean;
}

export interface DraftState {
  formType: FormType;
  values: Record<string, string>;
  /** Created once per draft and reused for every submit attempt. */
  idempotencyKey: string;
  submission: "idle" | "failed";
  attempts: number;
  lastError: string | null;
  ticket: Ticket | null;
}

export interface Session {
  id: string;
  title: string;
  serviceId: ServiceId | null;
  status: SessionStatus;
  createdAt: string;
  updatedAt: string;
  scenario: ScenarioId | null;
  /** A question to ask as soon as the conversation opens. */
  pendingQuestion: string | null;
  messages: Message[];
  intake: IntakeState | null;
  draft: DraftState | null;
  escalation: EscalationResult | null;
  /** Answer the user asked to hand off to a person. */
  handoffMessageId: string | null;
}
