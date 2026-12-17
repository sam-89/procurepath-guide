import type { AskResponse, FormType, Ticket, TicketStatus } from "@/api/types";

/**
 * SAMPLE request-status data. Stands in for a status lookup in the ticketing
 * system; queue names, people and timings are placeholders, not real ones.
 */

const DAY = 24 * 3_600_000;

export const SAMPLE_TICKET_REF = "REQ-SAMPLE-0042";
/** The sample request was submitted this long ago and is already in review. */
export const SAMPLE_TICKET_AGE_MS = 5 * DAY;

const SYSTEM = "ServiceNow (mock)";
const QUEUE = "MSC Review Queue (sample)";
const REVIEWER = "MSC Reviewer (sample)";

const requestTypes: Record<FormType, string> = {
  nspr: "Non-Standard Payment Request (NSPR)",
  po: "Purchase order request",
};

export function sampleSubmittedTicket(createdAtMs: number): Ticket {
  return {
    ticketRef: SAMPLE_TICKET_REF,
    status: "msc_review_pending",
    statusLabel: "MSC review pending",
    system: SYSTEM,
    formType: "nspr",
    idempotencyKey: "seed-submitted",
    createdAt: new Date(createdAtMs).toISOString(),
  };
}

export { statusQuestion } from "@/features/conversation/status";

const REFERENCE = /\bREQ-[A-Z]+-\d{1,6}\b/i;
const STATUS_WORDS =
  /\b(status|progress|any updates?|track(ing)?|where is|what happened|any news)\b/i;
const REQUEST_WORDS = /\b(request|ticket|submission|nspr)\b/i;

/**
 * Detects a request-status question. `ref` is the reference named in the
 * question, or null when the user said something like "my request".
 */
export function statusIntent(question: string): { ref: string | null } | null {
  const reference = REFERENCE.exec(question)?.[0];
  if (reference) return { ref: reference.toUpperCase() };
  if (STATUS_WORDS.test(question) && REQUEST_WORDS.test(question)) return { ref: null };
  return null;
}

/** queued: waiting for a reviewer. in_review: a reviewer has picked it up. */
export function buildTicketStatus(ticket: Ticket, stage: "queued" | "in_review"): TicketStatus {
  const inReview = stage === "in_review";
  const reviewStartedAt = new Date(new Date(ticket.createdAt).getTime() + DAY).toISOString();
  return {
    ticketRef: ticket.ticketRef,
    system: ticket.system,
    formType: ticket.formType,
    requestType: requestTypes[ticket.formType],
    status: inReview ? "in_msc_review" : "msc_review_pending",
    statusLabel: inReview ? "In MSC review" : "MSC review pending",
    assignedTo: inReview ? REVIEWER : QUEUE,
    createdAt: ticket.createdAt,
    updatedAt: inReview ? reviewStartedAt : ticket.createdAt,
    steps: [
      {
        id: "submitted",
        label: "Request submitted",
        state: "done",
        at: ticket.createdAt,
        note: `Created in ${ticket.system} after you confirmed the form.`,
      },
      {
        id: "queued",
        label: "Waiting for MSC review",
        state: inReview ? "done" : "current",
        at: ticket.createdAt,
        note: `Placed in ${QUEUE}.`,
      },
      {
        id: "in_review",
        label: "MSC review in progress",
        state: inReview ? "current" : "upcoming",
        at: inReview ? reviewStartedAt : null,
        note: inReview
          ? `Picked up by ${REVIEWER}.`
          : "A reviewer checks the request and its documents.",
      },
      {
        id: "decision",
        label: "Decision and notification",
        state: "upcoming",
        at: null,
        note: "MSC decides and you are notified of the outcome.",
      },
    ],
    nextStep: inReview
      ? "A reviewer is checking the request. They will contact you if anything is missing. You don't need to do anything right now."
      : "A reviewer will pick the request up from the queue. You don't need to do anything right now.",
    expected: inReview
      ? "Decision usually within 3 business days of review starting (sample)"
      : "Review usually starts within 2 business days (sample)",
  };
}

export function buildStatusResponse(
  id: string,
  question: string,
  ref: string | null,
  ticketStatus: TicketStatus | null,
): AskResponse {
  const refusalReason = ticketStatus
    ? null
    : ref
      ? `I couldn't find a request with the reference ${ref}. Check the reference and try again, or ask a person in MSC to look it up.`
      : "Which request do you mean? Include its reference in your question, for example REQ-DEMO-0001.";
  return {
    id,
    kind: "status",
    intent: "Status check",
    route: {
      domain: "Source-to-Pay",
      service: "Request status",
      serviceId: ticketStatus?.formType ?? "routing",
    },
    confidence: ref ? 0.97 : 0.8,
    certificationStatus: null,
    answer: null,
    sources: [],
    closestMatches: [],
    refusalReason,
    handoffSummary: [
      `Employee question: "${question}"`,
      "Routed to: Source-to-Pay > Request status",
      ticketStatus
        ? `Request ${ticketStatus.ticketRef}: ${ticketStatus.statusLabel}, with ${ticketStatus.assignedTo}.`
        : `The assistant could not find ${ref ?? "a request reference"}.`,
      "Help needed: the employee asked to talk to a person about this request.",
    ].join("\n"),
    nextAction: null,
    ticketStatus,
  };
}
