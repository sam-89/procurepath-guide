import type { ScenarioId } from "@/api/types";
import { readyForReview, sampleAnswers, submittedNspr } from "@/features/sessions/seed";
import { useSessions } from "@/features/sessions/store";
import { scenarioFixture, seedQuestions } from "@/mocks/fixtures/scenarios";
import { SAMPLE_TICKET_REF, statusQuestion } from "@/mocks/fixtures/tickets";

/** Demo panel entries: the API scenarios plus flows that need no forced fixture. */
export type DemoScenarioId = ScenarioId | "request-status";

export const scenarioList: ReadonlyArray<{
  id: DemoScenarioId;
  label: string;
  description: string;
}> = [
  {
    id: "certified-answer",
    label: "Certified answer",
    description: "T&E question answered from two certified sources.",
  },
  {
    id: "review-due",
    label: "Review-due answer",
    description: "Invoice question answered from a source whose review is due soon.",
  },
  {
    id: "expired-content",
    label: "Expired content",
    description: "Vendor onboarding: the only source is expired, so no answer is shown.",
  },
  {
    id: "escalation",
    label: "Escalation",
    description: "No certified answer. Closest topics and a hand-off to a person.",
  },
  {
    id: "nspr-happy-path",
    label: "NSPR happy path",
    description: "Answer, guided intake, form confirmation and mock ticket.",
  },
  {
    id: "po-missing-fields",
    label: "PO with missing fields",
    description: "Form review opens with one missing and one invalid field.",
  },
  {
    id: "submission-failure",
    label: "Submission failure",
    description: "First submit fails. Retry returns one ticket, never a duplicate.",
  },
  {
    id: "request-status",
    label: "Request status",
    description: "A submitted request: ask for its status and see progress and next steps.",
  },
];

/** Creates a session for the scenario and returns its id. */
export function startScenario(id: DemoScenarioId): string {
  const store = useSessions.getState();
  if (id === "request-status") {
    const session = submittedNspr(Date.now(), false);
    store.insertSession({
      ...session,
      title: "NSPR request (status check)",
      pendingQuestion: statusQuestion(SAMPLE_TICKET_REF),
    });
    return session.id;
  }
  if (id === "po-missing-fields") {
    const session = readyForReview(
      "po",
      { ...sampleAnswers.po, costCenter: "", amount: "about twelve thousand" },
      id,
      Date.now(),
    );
    store.insertSession({ ...session, title: "PO request (missing fields)" });
    return session.id;
  }
  if (id === "submission-failure") {
    const session = readyForReview("nspr", sampleAnswers.nspr, id, Date.now());
    store.insertSession({ ...session, title: "NSPR request (submission failure)" });
    return session.id;
  }
  return store.createSession({ question: seedQuestions[scenarioFixture[id]], scenario: id });
}
