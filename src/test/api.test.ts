import { beforeEach, describe, expect, it } from "vitest";
import { api, ApiError } from "@/api";
import { mockConfig } from "@/mocks/handlers";

mockConfig.latency = { ask: 0, submit: 0, other: 0 };

const ticketRequest = (idempotencyKey: string) => ({
  idempotencyKey,
  sessionId: "session-1",
  formType: "nspr" as const,
  values: { vendorName: "Northwind Event Services (sample)" },
});

describe("mock API contract", () => {
  beforeEach(async () => {
    await api.resetDemo();
  });

  it("returns a certified answer with source, owner and review date", async () => {
    const response = await api.askQuestion({
      sessionId: "s",
      question: "What is the daily meal limit when I travel for work?",
    });

    expect(response.kind).toBe("answer");
    expect(response.certificationStatus).toBe("certified");
    expect(response.answer).toBeTruthy();
    expect(response.route).toMatchObject({ domain: "Source-to-Pay", service: "Travel & Expense" });
    expect(response.sources.length).toBeGreaterThan(0);
    for (const source of response.sources) {
      expect(source.title).toContain("(sample)");
      expect(source.owner).toContain("(sample)");
      expect(source.reviewDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("refuses to answer from expired content and offers a hand-off summary", async () => {
    const response = await api.askQuestion({
      sessionId: "s",
      question: "How do I onboard a new vendor?",
      scenario: "expired-content",
    });

    expect(response.kind).toBe("refusal");
    expect(response.answer).toBeNull();
    expect(response.certificationStatus).toBe("expired");
    expect(response.handoffSummary).toContain("How do I onboard a new vendor?");
  });

  it("marks an answer as review due when its source review is coming up", async () => {
    const response = await api.askQuestion({
      sessionId: "s",
      question: "x",
      scenario: "review-due",
    });

    expect(response.kind).toBe("answer");
    expect(response.certificationStatus).toBe("review_due");
  });

  it("offers closest matches instead of an answer when nothing certified matches", async () => {
    const response = await api.askQuestion({ sessionId: "s", question: "What is for lunch?" });

    expect(response.kind).toBe("no_match");
    expect(response.answer).toBeNull();
    expect(response.closestMatches.length).toBeGreaterThan(0);
  });

  it("returns the same ticket when a submission is retried with the same idempotency key", async () => {
    const first = await api.submitTicket(ticketRequest("key-a"));
    const retry = await api.submitTicket(ticketRequest("key-a"));
    const other = await api.submitTicket(ticketRequest("key-b"));

    expect(first.ticketRef).toBe("REQ-DEMO-0001");
    expect(first.statusLabel).toBe("MSC review pending");
    expect(retry).toEqual(first);
    expect(other.ticketRef).toBe("REQ-DEMO-0002");
  });

  it("fails the first attempt in the submission-failure scenario, then creates one ticket", async () => {
    const request = { ...ticketRequest("key-fail"), demoScenario: "submission-failure" as const };

    await expect(api.submitTicket(request)).rejects.toBeInstanceOf(ApiError);
    const ticket = await api.submitTicket(request);
    const again = await api.submitTicket(request);

    expect(ticket.ticketRef).toBe("REQ-DEMO-0001");
    expect(again.ticketRef).toBe("REQ-DEMO-0001");
  });

  it("stores and returns a saved draft", async () => {
    expect(await api.savedDraft("session-1")).toBeNull();

    await api.saveDraft({ sessionId: "session-1", formType: "po", values: { amount: "10.00" } });
    const draft = await api.savedDraft("session-1");

    expect(draft?.values).toEqual({ amount: "10.00" });
  });

  it("returns one escalation case per session", async () => {
    const request = {
      sessionId: "s1",
      summary: "Help",
      route: "Source-to-Pay",
      reason: "user_request" as const,
    };

    const first = await api.escalate(request);
    const second = await api.escalate(request);

    expect(first.caseRef).toBe("ESC-DEMO-0001");
    expect(second.caseRef).toBe(first.caseRef);
  });
});

describe("request status through conversation", () => {
  it("reports MSC review pending for a request that was just submitted", async () => {
    const ticket = await api.submitTicket(ticketRequest("key-status"));

    const response = await api.askQuestion({
      sessionId: "s",
      question: `What is the status of ${ticket.ticketRef}?`,
    });

    expect(response.kind).toBe("status");
    expect(response.answer).toBeNull();
    expect(response.route.service).toBe("Request status");
    expect(response.ticketStatus).toMatchObject({
      ticketRef: "REQ-DEMO-0001",
      statusLabel: "MSC review pending",
      createdAt: ticket.createdAt,
    });
    expect(response.ticketStatus?.steps.map((step) => step.state)).toEqual([
      "done",
      "current",
      "upcoming",
      "upcoming",
    ]);
  });

  it("resolves 'my request' to the request raised in the conversation", async () => {
    const ticket = await api.submitTicket(ticketRequest("key-mine"));

    const response = await api.askQuestion({
      sessionId: "s",
      question: "Any update on my request?",
      ticketRef: ticket.ticketRef,
    });

    expect(response.ticketStatus?.ticketRef).toBe(ticket.ticketRef);
  });

  it("shows the sample request as in MSC review", async () => {
    const response = await api.askQuestion({
      sessionId: "s",
      question: "where is req-sample-0042",
    });

    expect(response.ticketStatus?.statusLabel).toBe("In MSC review");
    expect(response.ticketStatus?.assignedTo).toContain("(sample)");
  });

  it("does not invent a status for an unknown reference or a missing one", async () => {
    const unknown = await api.askQuestion({
      sessionId: "s",
      question: "What is the status of REQ-DEMO-0999?",
    });
    const noReference = await api.askQuestion({
      sessionId: "s",
      question: "What is the status of my request?",
    });

    expect(unknown.kind).toBe("status");
    expect(unknown.ticketStatus).toBeNull();
    expect(unknown.refusalReason).toContain("REQ-DEMO-0999");
    expect(noReference.ticketStatus).toBeNull();
    expect(noReference.refusalReason).toContain("reference");
  });
});

describe("intent matching for the home tiles", () => {
  it.each([
    ["I need to pay a vendor outside the normal PO process", "NSPR"],
    ["How do I create a purchase order?", "PO creation"],
    ["How do I onboard a new vendor?", "Vendor onboarding"],
    ["What is the daily meal limit when I travel for work?", "Travel & Expense"],
    ["When will my vendor's invoice be paid?", "Invoice & payment"],
    ["Which MSC team handles my request?", "MSC navigation"],
  ])("routes %j to %s", async (question, service) => {
    const response = await api.askQuestion({ sessionId: "s", question });

    expect(response.route.service).toBe(service);
  });
});
