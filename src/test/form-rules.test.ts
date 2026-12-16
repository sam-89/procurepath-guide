import { beforeEach, describe, expect, it } from "vitest";
import { checkFields, countIssues } from "@/features/form-review/schema";
import { assembleValues, formDefinitions, normalizeAnswer } from "@/features/intake/definitions";
import { sampleAnswers } from "@/features/sessions/seed";
import { useSessions } from "@/features/sessions/store";
import type { Ticket } from "@/api/types";

describe("form validation", () => {
  it("confirms every field of a complete NSPR", () => {
    const values = assembleValues(formDefinitions.nspr, sampleAnswers.nspr);

    expect(countIssues(checkFields("nspr", values))).toBe(0);
  });

  it("flags an empty field as missing and a malformed one as invalid", () => {
    const values = assembleValues(formDefinitions.po, {
      ...sampleAnswers.po,
      costCenter: "",
      amount: "about twelve thousand",
    });

    const checks = checkFields("po", values);

    expect(checks["costCenter"]?.state).toBe("missing");
    expect(checks["amount"]?.state).toBe("invalid");
    expect(checks["vendorName"]?.state).toBe("confirmed");
    expect(countIssues(checks)).toBe(2);
  });

  it("rejects a cost center that is not in the CC-0000 format", () => {
    const values = assembleValues(formDefinitions.po, { ...sampleAnswers.po, costCenter: "4100" });

    expect(checkFields("po", values)["costCenter"]?.state).toBe("invalid");
  });

  it("turns a spoken amount into a form value", () => {
    const step = formDefinitions.nspr.steps.find((candidate) => candidate.field === "amount");

    expect(step && normalizeAnswer(step, "$4,850 USD")).toBe("4850.00");
  });
});

describe("session rules", () => {
  beforeEach(() => {
    localStorage.clear();
    useSessions.setState({ sessions: {}, order: [], seeded: false });
  });

  const ticket: Ticket = {
    ticketRef: "REQ-DEMO-0001",
    status: "msc_review_pending",
    statusLabel: "MSC review pending",
    system: "ServiceNow (mock)",
    formType: "nspr",
    idempotencyKey: "k",
    createdAt: "2026-12-16T00:00:00.000Z",
  };

  function completeNsprIntake(): string {
    const store = useSessions.getState();
    const id = store.createSession({ question: "NSPR" });
    store.startIntake(id, "nspr");
    for (const answer of [
      "No",
      "Northwind Event Services (sample)",
      "Yes, I have it",
      "4,850.00",
      sampleAnswers.nspr["justification"] ?? "",
    ]) {
      useSessions.getState().answerIntake(id, answer);
    }
    return id;
  }

  it("assembles the form from the conversation and waits for confirmation", () => {
    const id = completeNsprIntake();
    const session = useSessions.getState().sessions[id];

    expect(session?.status).toBe("confirmation_pending");
    expect(session?.draft?.ticket).toBeNull();
    expect(session?.draft?.values).toMatchObject({
      contractLinked: "no",
      vendorName: "Northwind Event Services (sample)",
      w9OnFile: "yes",
      amount: "4850.00",
    });
  });

  it("never records a second ticket for the same session", () => {
    const id = completeNsprIntake();

    useSessions.getState().markSubmitted(id, ticket);
    useSessions.getState().markSubmitted(id, { ...ticket, ticketRef: "REQ-DEMO-0002" });

    const session = useSessions.getState().sessions[id];
    expect(session?.status).toBe("submitted");
    expect(session?.draft?.ticket?.ticketRef).toBe("REQ-DEMO-0001");
    expect(session?.messages.filter((message) => message.kind === "ticket")).toHaveLength(1);
  });

  it("keeps the draft and its request ID when a submission fails", () => {
    const id = completeNsprIntake();
    const before = useSessions.getState().sessions[id]?.draft;

    useSessions.getState().markSubmitFailed(id, "The ticketing service did not respond.");

    const after = useSessions.getState().sessions[id]?.draft;
    expect(after?.submission).toBe("failed");
    expect(after?.values).toEqual(before?.values);
    expect(after?.idempotencyKey).toBe(before?.idempotencyKey);
  });

  it("pauses an unfinished intake and offers it for resuming", () => {
    const store = useSessions.getState();
    const id = store.createSession({ question: "PO" });
    store.startIntake(id, "po");
    useSessions.getState().answerIntake(id, "Contoso Office Furnishings (sample)");

    useSessions.getState().pauseSession(id);

    expect(useSessions.getState().sessions[id]?.status).toBe("paused");
    expect(useSessions.getState().sessions[id]?.intake?.stepIndex).toBe(1);
  });
});
