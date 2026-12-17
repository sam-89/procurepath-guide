import { delay, http, HttpResponse } from "msw";
import type {
  AskRequest,
  EscalateRequest,
  EscalationResult,
  SaveDraftRequest,
  SavedDraft,
  ScenarioId,
  SubmitTicketRequest,
  Ticket,
} from "@/api/types";
import { readDb, reference, resetDb, writeDb } from "./db";
import { buildResponse, matchFixture, scenarioFixture } from "./fixtures/scenarios";
import { getSourceById } from "./fixtures/sources";
import {
  buildStatusResponse,
  buildTicketStatus,
  sampleSubmittedTicket,
  SAMPLE_TICKET_AGE_MS,
  SAMPLE_TICKET_REF,
  statusIntent,
} from "./fixtures/tickets";

/** Simulated latency in ms. Tests set this to 0. */
export const mockConfig = { latency: { ask: 700, submit: 1100, other: 350 } };

let responseCounter = 0;

const isScenario = (value: unknown): value is ScenarioId =>
  typeof value === "string" && value in scenarioFixture;

/** Looks a request up the way a ticketing system would: by its reference. */
function findTicketStatus(ref: string) {
  const created = Object.values(readDb().tickets).find((ticket) => ticket.ticketRef === ref);
  if (created) return buildTicketStatus(created, "queued");
  if (ref === SAMPLE_TICKET_REF) {
    return buildTicketStatus(sampleSubmittedTicket(Date.now() - SAMPLE_TICKET_AGE_MS), "in_review");
  }
  return null;
}

/**
 * MSW request handlers: the whole mock backend. Paths use a leading wildcard so
 * they match whatever origin the demo is served from.
 */
export const handlers = [
  http.post("*/api/assistant/ask", async ({ request }) => {
    const body = (await request.json()) as AskRequest;
    await delay(mockConfig.latency.ask);
    const question = body.question.trim();
    if (!question) {
      return HttpResponse.json({ message: "Enter a question." }, { status: 400 });
    }
    responseCounter += 1;
    const statusRequest = isScenario(body.scenario) ? null : statusIntent(question);
    if (statusRequest) {
      const ref = statusRequest.ref ?? body.ticketRef?.toUpperCase() ?? null;
      return HttpResponse.json(
        buildStatusResponse(
          `ans-${Date.now()}-${responseCounter}`,
          question,
          ref,
          ref ? findTicketStatus(ref) : null,
        ),
      );
    }
    const fixtureId = isScenario(body.scenario)
      ? scenarioFixture[body.scenario]
      : matchFixture(question);
    return HttpResponse.json(
      buildResponse(`ans-${Date.now()}-${responseCounter}`, fixtureId, question),
    );
  }),

  http.get("*/api/sources/:id", async ({ params }) => {
    await delay(mockConfig.latency.other);
    const source = getSourceById(String(params["id"]));
    if (!source) return HttpResponse.json({ message: "Source not found." }, { status: 404 });
    return HttpResponse.json(source);
  }),

  http.post("*/api/escalations", async ({ request }) => {
    const body = (await request.json()) as EscalateRequest;
    await delay(mockConfig.latency.other);
    const db = readDb();
    const existing = db.escalations[body.sessionId];
    if (existing) return HttpResponse.json(existing);
    const result: EscalationResult = {
      caseRef: reference("ESC", Object.keys(db.escalations).length + 1),
      queue: "MSC Support Desk (sample)",
      status: "queued",
      expectedResponse: "Within 1 business day (sample)",
      createdAt: new Date().toISOString(),
    };
    writeDb({ ...db, escalations: { ...db.escalations, [body.sessionId]: result } });
    return HttpResponse.json(result, { status: 201 });
  }),

  http.get("*/api/drafts/:sessionId", async ({ params }) => {
    await delay(mockConfig.latency.other);
    const draft = readDb().drafts[String(params["sessionId"])];
    if (!draft) return HttpResponse.json({ message: "No saved draft." }, { status: 404 });
    return HttpResponse.json(draft);
  }),

  http.put("*/api/drafts/:sessionId", async ({ request, params }) => {
    const body = (await request.json()) as SaveDraftRequest;
    await delay(mockConfig.latency.other);
    const sessionId = String(params["sessionId"]);
    const draft: SavedDraft = {
      sessionId,
      formType: body.formType,
      values: body.values,
      savedAt: new Date().toISOString(),
    };
    const db = readDb();
    writeDb({ ...db, drafts: { ...db.drafts, [sessionId]: draft } });
    return HttpResponse.json(draft);
  }),

  http.post("*/api/tickets", async ({ request }) => {
    const key = request.headers.get("Idempotency-Key");
    const scenario = request.headers.get("X-Demo-Scenario");
    const body = (await request.json()) as Omit<SubmitTicketRequest, "idempotencyKey">;
    await delay(mockConfig.latency.submit);
    if (!key) {
      return HttpResponse.json({ message: "Missing idempotency key." }, { status: 400 });
    }
    const db = readDb();

    // Same key, same ticket: a retry can never create a duplicate.
    const existing = db.tickets[key];
    if (existing) return HttpResponse.json(existing);

    // Demo scenario: the first attempt for a key fails before any ticket exists.
    if (scenario === "submission-failure" && !db.failedOnce.includes(key)) {
      writeDb({ ...db, failedOnce: [...db.failedOnce, key] });
      return HttpResponse.json(
        { message: "The ticketing service did not respond. No ticket was created." },
        { status: 503 },
      );
    }

    const ticket: Ticket = {
      ticketRef: reference("REQ", Object.keys(db.tickets).length + 1),
      status: "msc_review_pending",
      statusLabel: "MSC review pending",
      system: "ServiceNow (mock)",
      formType: body.formType,
      idempotencyKey: key,
      createdAt: new Date().toISOString(),
    };
    writeDb({ ...db, tickets: { ...db.tickets, [key]: ticket } });
    return HttpResponse.json(ticket, { status: 201 });
  }),

  http.post("*/api/demo/reset", () => {
    resetDb();
    return new HttpResponse(null, { status: 204 });
  }),
];
