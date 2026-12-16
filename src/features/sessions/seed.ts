import type { FormType, ScenarioId, Ticket } from "@/api/types";
import { assembleValues, formDefinitions } from "@/features/intake/definitions";
import { newId } from "@/lib/format";
import { buildResponse, seedQuestions, type FixtureId } from "@/mocks/fixtures/scenarios";
import type { Message, Session } from "./types";

/** SAMPLE sessions so the demo opens with believable history. */

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const iso = (ms: number) => new Date(ms).toISOString();

function qa(fixture: Exclude<FixtureId, "unknown">, at: number): Message[] {
  const question = seedQuestions[fixture];
  return [
    { id: newId(), role: "user", kind: "user", text: question, at: iso(at) },
    {
      id: newId(),
      role: "assistant",
      kind: "answer",
      question,
      response: buildResponse(`seed-${fixture}`, fixture, question),
      feedback: null,
      at: iso(at + 4000),
    },
  ];
}

function blank(id: string, title: string, at: number): Session {
  return {
    id,
    title,
    serviceId: null,
    status: "active",
    createdAt: iso(at),
    updatedAt: iso(at),
    scenario: null,
    pendingQuestion: null,
    messages: [],
    intake: null,
    draft: null,
    escalation: null,
    handoffMessageId: null,
  };
}

export const sampleAnswers: Record<FormType, Record<string, string>> = {
  nspr: {
    contractLinked: "no",
    vendorName: "Northwind Event Services (sample)",
    w9OnFile: "yes",
    amount: "4850.00",
    justification:
      "One-time venue deposit for a regional team event. The venue does not accept purchase orders (sample).",
  },
  po: {
    vendorName: "Contoso Office Furnishings (sample)",
    description: "12 ergonomic desk chairs for the new team area",
    amount: "8400.00",
    costCenter: "CC-4100",
    deliveryDate: "2027-01-29",
  },
};

/** A session that has finished intake and is waiting for the user to confirm the form. */
export function readyForReview(
  formType: FormType,
  answers: Record<string, string>,
  scenario: ScenarioId | null,
  at: number,
): Session {
  const definition = formDefinitions[formType];
  const fixture = formType === "nspr" ? "nspr" : "po";
  return {
    ...blank(newId(), definition.shortTitle, at),
    serviceId: formType,
    status: "confirmation_pending",
    scenario,
    messages: [
      ...qa(fixture, at - 5 * 60_000),
      { id: newId(), role: "assistant", kind: "review", formType, at: iso(at) },
    ],
    intake: {
      formType,
      stepIndex: definition.steps.length,
      answers,
      completed: true,
    },
    draft: {
      formType,
      values: assembleValues(definition, answers),
      idempotencyKey: newId(),
      submission: "idle",
      attempts: 0,
      lastError: null,
      ticket: null,
    },
  };
}

export function buildSeedSessions(now: number): Session[] {
  const poAt = now - 2 * DAY;
  const pausedPo: Session = {
    ...blank(newId(), "PO request (draft)", poAt),
    serviceId: "po",
    status: "paused",
    messages: [
      ...qa("po", poAt - 10 * 60_000),
      {
        id: newId(),
        role: "assistant",
        kind: "intake",
        formType: "po",
        stepId: "vendor",
        at: iso(poAt - 8 * 60_000),
      },
      {
        id: newId(),
        role: "user",
        kind: "user",
        text: sampleAnswers.po["vendorName"] ?? "",
        at: iso(poAt - 7 * 60_000),
      },
      {
        id: newId(),
        role: "assistant",
        kind: "intake",
        formType: "po",
        stepId: "description",
        at: iso(poAt - 7 * 60_000),
      },
      {
        id: newId(),
        role: "user",
        kind: "user",
        text: sampleAnswers.po["description"] ?? "",
        at: iso(poAt - 5 * 60_000),
      },
      {
        id: newId(),
        role: "assistant",
        kind: "intake",
        formType: "po",
        stepId: "amount",
        at: iso(poAt),
      },
    ],
    intake: {
      formType: "po",
      stepIndex: 2,
      answers: {
        vendorName: sampleAnswers.po["vendorName"] ?? "",
        description: sampleAnswers.po["description"] ?? "",
      },
      completed: false,
    },
  };

  const travel: Session = {
    ...blank(newId(), seedQuestions.travel, now - DAY),
    serviceId: "travel",
    messages: qa("travel", now - DAY),
  };

  const submittedAt = now - 5 * DAY;
  const ticket: Ticket = {
    ticketRef: "REQ-SAMPLE-0042",
    status: "msc_review_pending",
    statusLabel: "MSC review pending",
    system: "ServiceNow (mock)",
    formType: "nspr",
    idempotencyKey: "seed-submitted",
    createdAt: iso(submittedAt),
  };
  const submittedBase = readyForReview("nspr", sampleAnswers.nspr, null, submittedAt);
  const submitted: Session = {
    ...submittedBase,
    title: "NSPR request",
    status: "submitted",
    messages: [
      ...submittedBase.messages,
      { id: newId(), role: "assistant", kind: "ticket", ticket, at: iso(submittedAt + 60_000) },
    ],
    draft: submittedBase.draft ? { ...submittedBase.draft, ticket, attempts: 1 } : null,
  };

  const escalatedAt = now - 6 * DAY;
  const escalation = {
    caseRef: "ESC-SAMPLE-0017",
    queue: "MSC Support Desk (sample)",
    status: "queued" as const,
    expectedResponse: "Within 1 business day (sample)",
    createdAt: iso(escalatedAt + 60_000),
  };
  const escalated: Session = {
    ...blank(newId(), seedQuestions.vendor, escalatedAt),
    serviceId: "vendor",
    status: "escalated",
    messages: [
      ...qa("vendor", escalatedAt),
      { id: newId(), role: "assistant", kind: "escalated", escalation, at: escalation.createdAt },
    ],
    escalation,
  };

  return [travel, pausedPo, submitted, escalated].map((session) => ({
    ...session,
    updatedAt: session.messages.at(-1)?.at ?? session.updatedAt,
  }));
}
