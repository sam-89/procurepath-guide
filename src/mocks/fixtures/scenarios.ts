import type {
  AskResponse,
  CertificationStatus,
  ClosestMatch,
  RouteInfo,
  ScenarioId,
  ServiceId,
  Source,
} from "@/api/types";
import { sources } from "./sources";

/**
 * SAMPLE scenario fixtures for the 7 demo scenarios (plus two supporting answers
 * so each of the 6 home tiles has a response). Nothing here is real policy.
 */

export type FixtureId =
  "travel" | "invoice" | "vendor" | "dispute" | "nspr" | "po" | "routing" | "unknown";

const DOMAIN = "Source-to-Pay";

export const routes: Record<ServiceId, RouteInfo> = {
  nspr: { domain: DOMAIN, service: "NSPR", serviceId: "nspr" },
  po: { domain: DOMAIN, service: "PO creation", serviceId: "po" },
  vendor: { domain: DOMAIN, service: "Vendor onboarding", serviceId: "vendor" },
  travel: { domain: DOMAIN, service: "Travel & Expense", serviceId: "travel" },
  invoice: { domain: DOMAIN, service: "Invoice & payment", serviceId: "invoice" },
  routing: { domain: DOMAIN, service: "MSC navigation", serviceId: "routing" },
};

/** The seed question for each fixture. Home tiles and closest matches reuse them. */
export const seedQuestions: Record<Exclude<FixtureId, "unknown">, string> = {
  travel: "What is the daily meal limit when I travel for work?",
  invoice: "When will my vendor's invoice be paid?",
  vendor: "How do I onboard a new vendor?",
  dispute: "I need to dispute a duplicate invoice payment",
  nspr: "I need to pay a vendor outside the normal PO process",
  po: "How do I create a purchase order?",
  routing: "Which MSC team handles my request?",
};

function match(id: Exclude<FixtureId, "unknown">): ClosestMatch {
  const service: Record<Exclude<FixtureId, "unknown">, ServiceId> = {
    travel: "travel",
    invoice: "invoice",
    vendor: "vendor",
    dispute: "invoice",
    nspr: "nspr",
    po: "po",
    routing: "routing",
  };
  return { id, question: seedQuestions[id], service: routes[service[id]].service };
}

const severity: Record<CertificationStatus, number> = {
  certified: 0,
  review_due: 1,
  uncertified: 2,
  expired: 3,
};

/** An answer is only as trustworthy as its least-certified source. */
export function worstStatus(list: readonly Source[]): CertificationStatus | null {
  let worst: CertificationStatus | null = null;
  for (const source of list) {
    if (worst === null || severity[source.certificationStatus] > severity[worst]) {
      worst = source.certificationStatus;
    }
  }
  return worst;
}

type Fixture = Omit<
  AskResponse,
  "id" | "certificationStatus" | "handoffSummary" | "ticketStatus"
> & {
  handoff: ((question: string) => string) | null;
};

const fixtures: Record<FixtureId, Fixture> = {
  travel: {
    kind: "answer",
    intent: "Policy question",
    route: routes.travel,
    confidence: 0.94,
    answer:
      "For business travel, meals are reimbursed at actual cost up to **$75 per day (sample value)**, including tax and tip.\n\n- An itemized receipt is required for any single meal of **$25 (sample value)** or more.\n- Alcohol is not reimbursable unless it is pre-approved for a client event.\n- Submit meal expenses within **30 days** of the trip end date.",
    sources: [sources["SRC-TE-001"], sources["SRC-TE-002"]],
    closestMatches: [],
    refusalReason: null,
    handoff: null,
    nextAction: null,
  },
  invoice: {
    kind: "answer",
    intent: "Status question",
    route: routes.invoice,
    confidence: 0.88,
    answer:
      "Approved invoices are paid on the vendor's contracted payment terms, counted from the **invoice receipt date**, not the date printed on the invoice.\n\n1. Check the invoice status: *Received*, *In approval*, *Scheduled* or *Paid*.\n2. If it has been *In approval* for more than **5 business days (sample value)**, contact the approver shown on the invoice.\n3. If it is *Scheduled*, the date shown is the payment release date.\n\nI can't see or change individual invoices in this demo.",
    sources: [sources["SRC-INV-001"]],
    closestMatches: [],
    refusalReason: null,
    handoff: null,
    nextAction: null,
  },
  vendor: {
    kind: "refusal",
    intent: "Process question",
    route: routes.vendor,
    confidence: 0.9,
    answer: null,
    sources: [sources["SRC-VEN-001"]],
    closestMatches: [match("nspr"), match("po")],
    refusalReason:
      "The only matching source, Vendor Onboarding Checklist (sample), passed its review date on 14 Mar 2026 and has not been re-certified. Showing it could give you outdated steps.",
    handoff: (question) =>
      [
        `Employee question: "${question}"`,
        "Routed to: Source-to-Pay > Vendor onboarding",
        "Why the assistant did not answer: the only matching source, SOP-VEN-001 (sample), expired on 14 Mar 2026 and is awaiting re-certification by Vendor Management Process Owner (sample).",
        "Help needed: current vendor onboarding steps and required documents.",
      ].join("\n"),
    nextAction: null,
  },
  dispute: {
    kind: "no_match",
    intent: "Dispute",
    route: routes.invoice,
    confidence: 0.31,
    answer: null,
    sources: [],
    closestMatches: [match("invoice"), match("routing")],
    refusalReason:
      "There is no certified guidance for payment disputes yet, so I won't guess. A person in MSC can look into this with you.",
    handoff: (question) =>
      [
        `Employee question: "${question}"`,
        "Routed to: Source-to-Pay > Invoice & payment",
        "Why the assistant did not answer: no certified source covers payment disputes.",
        "Help needed: review of a possible duplicate invoice payment.",
      ].join("\n"),
    nextAction: null,
  },
  nspr: {
    kind: "answer",
    intent: "Request",
    route: routes.nspr,
    confidence: 0.92,
    answer:
      "That is handled with a **Non-Standard Payment Request (NSPR)**. It is used when a payment cannot follow the standard purchase order process, for example a one-time payment or an urgent settlement.\n\nBefore MSC can review it, you will need:\n\n- the vendor's name and whether the payment is tied to an existing contract\n- the vendor's **W-9** on file\n- the amount and cost center\n- a short business justification\n\nI can ask you these questions and assemble the request for you to review. Nothing is submitted until you confirm.",
    sources: [sources["SRC-NSPR-001"], sources["SRC-NSPR-002"]],
    closestMatches: [],
    refusalReason: null,
    handoff: null,
    nextAction: { type: "start_intake", formType: "nspr", label: "Start guided NSPR request" },
  },
  po: {
    kind: "answer",
    intent: "Request",
    route: routes.po,
    confidence: 0.93,
    answer:
      "A purchase order is required **before** goods or services are ordered from an approved vendor.\n\n1. Confirm the vendor is already approved.\n2. Describe what you are buying and the estimated total.\n3. Provide the cost center and the delivery date you need.\n4. MSC reviews the request and creates the purchase order.\n\nI can collect these details and prepare the request for your review. Nothing is submitted until you confirm.",
    sources: [sources["SRC-PO-001"]],
    closestMatches: [],
    refusalReason: null,
    handoff: null,
    nextAction: { type: "start_intake", formType: "po", label: "Start guided PO request" },
  },
  routing: {
    kind: "answer",
    intent: "Navigation",
    route: routes.routing,
    confidence: 0.9,
    answer:
      "MSC routes Source-to-Pay requests by what you need to do:\n\n- **Pay without a purchase order**: NSPR\n- **Buy from an approved vendor**: PO creation\n- **Work with a new vendor**: Vendor onboarding\n- **Trips and expenses**: Travel & Expense\n- **Invoice or payment status**: Invoice & payment\n\nTell me what you are trying to do and I will route it.",
    sources: [sources["SRC-MSC-001"]],
    closestMatches: [],
    refusalReason: null,
    handoff: null,
    nextAction: null,
  },
  unknown: {
    kind: "no_match",
    intent: "Unrecognized",
    route: routes.routing,
    confidence: 0.22,
    answer: null,
    sources: [],
    closestMatches: [match("routing"), match("po"), match("travel")],
    refusalReason:
      "I couldn't find certified guidance that answers this, so I won't guess. You can try one of the closest topics or hand this to a person in MSC.",
    handoff: (question) =>
      [
        `Employee question: "${question}"`,
        "Routed to: Source-to-Pay > MSC navigation",
        "Why the assistant did not answer: no certified source matched the question.",
        "Help needed: direction to the right MSC service.",
      ].join("\n"),
    nextAction: null,
  },
};

export const scenarioFixture: Record<ScenarioId, Exclude<FixtureId, "unknown">> = {
  "certified-answer": "travel",
  "review-due": "invoice",
  "expired-content": "vendor",
  escalation: "dispute",
  "nspr-happy-path": "nspr",
  "po-missing-fields": "po",
  "submission-failure": "nspr",
};

const matchers: ReadonlyArray<readonly [FixtureId, RegExp]> = [
  [
    "nspr",
    /nspr|non[- ]standard|outside the normal|without a (po|purchase order)|one[- ]time payment/i,
  ],
  ["dispute", /dispute|duplicate|overpa(id|yment)|chargeback/i],
  ["po", /purchase order|\bpo\b|requisition/i],
  ["invoice", /invoice|paid|payment status|remittance/i],
  ["vendor", /vendor|supplier|onboard/i],
  ["travel", /travel|expense|meal|hotel|per diem|receipt|trip/i],
  ["routing", /which (msc )?team|who (do i|should i)|where do i|route|msc|handles/i],
];

export function matchFixture(question: string): FixtureId {
  for (const [id, pattern] of matchers) {
    if (pattern.test(question)) return id;
  }
  return "unknown";
}

export function buildResponse(id: string, fixtureId: FixtureId, question: string): AskResponse {
  const { handoff, ...fixture } = fixtures[fixtureId];
  return {
    ...fixture,
    id,
    certificationStatus: worstStatus(fixture.sources),
    handoffSummary: handoff ? handoff(question) : null,
    ticketStatus: null,
  };
}
