/** Shared API contract for the assistant. All data in this demo is mock/sample data. */

export type ServiceId = "nspr" | "po" | "vendor" | "travel" | "invoice" | "routing";
export type CertificationStatus = "certified" | "review_due" | "expired" | "uncertified";
export type FormType = "nspr" | "po";

export type ScenarioId =
  | "certified-answer"
  | "review-due"
  | "expired-content"
  | "escalation"
  | "nspr-happy-path"
  | "po-missing-fields"
  | "submission-failure";

export interface Source {
  id: string;
  sopId: string;
  title: string;
  owner: string;
  /** ISO date (YYYY-MM-DD) of the last content review. */
  reviewDate: string;
  /** ISO date (YYYY-MM-DD) the next review is due. */
  nextReviewDate: string;
  certificationStatus: CertificationStatus;
  /** Markdown excerpt of the certified content. */
  excerpt: string;
  service: ServiceId;
}

export interface RouteInfo {
  domain: string;
  service: string;
  serviceId: ServiceId;
}

export interface ClosestMatch {
  id: string;
  question: string;
  service: string;
}

export interface NextAction {
  type: "start_intake";
  formType: FormType;
  label: string;
}

export interface AskRequest {
  sessionId: string;
  question: string;
  /** Demo only: forces a scenario fixture instead of intent matching. */
  scenario?: ScenarioId;
  /** Reference of the request raised in this conversation, so "my request" can be resolved. */
  ticketRef?: string;
}

export interface AskResponse {
  id: string;
  /**
   * answer: certified answer shown. refusal: only expired/uncertified content.
   * no_match: nothing certified found. status: a request status lookup (not knowledge content).
   */
  kind: "answer" | "refusal" | "no_match" | "status";
  intent: string;
  route: RouteInfo;
  /** 0..1 */
  confidence: number;
  certificationStatus: CertificationStatus | null;
  /** Markdown. Always null for refusal and no_match. */
  answer: string | null;
  sources: Source[];
  closestMatches: ClosestMatch[];
  refusalReason: string | null;
  handoffSummary: string | null;
  nextAction: NextAction | null;
  /** Set for kind "status" when the request was found; null when it was not. */
  ticketStatus: TicketStatus | null;
}

export type EscalationReason = "user_request" | "expired_content" | "no_certified_answer";

export interface EscalateRequest {
  sessionId: string;
  summary: string;
  route: string;
  reason: EscalationReason;
}

export interface EscalationResult {
  caseRef: string;
  queue: string;
  status: "queued";
  expectedResponse: string;
  createdAt: string;
}

export interface SavedDraft {
  sessionId: string;
  formType: FormType;
  values: Record<string, string>;
  savedAt: string;
}

export interface SaveDraftRequest {
  sessionId: string;
  formType: FormType;
  values: Record<string, string>;
}

export interface SubmitTicketRequest {
  /** Generated on the client. A retry with the same key returns the same ticket. */
  idempotencyKey: string;
  sessionId: string;
  formType: FormType;
  values: Record<string, string>;
  /** Demo only: lets the mock backend simulate a failure. */
  demoScenario?: ScenarioId;
}

export interface Ticket {
  ticketRef: string;
  status: "msc_review_pending";
  statusLabel: string;
  system: string;
  formType: FormType;
  idempotencyKey: string;
  createdAt: string;
}

export type TicketStepState = "done" | "current" | "upcoming";

export interface TicketStatusStep {
  id: string;
  label: string;
  state: TicketStepState;
  /** ISO date-time the step was reached, or null when it has not happened yet. */
  at: string | null;
  note: string;
}

/** The current state of a submitted request, read from the ticketing system. */
export interface TicketStatus {
  ticketRef: string;
  system: string;
  formType: FormType;
  requestType: string;
  status: "msc_review_pending" | "in_msc_review";
  statusLabel: string;
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
  steps: TicketStatusStep[];
  nextStep: string;
  expected: string;
}
