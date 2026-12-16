import type { ScenarioId } from "@/api/types";
import { readyForReview, sampleAnswers } from "@/features/sessions/seed";
import { useSessions } from "@/features/sessions/store";
import { scenarioFixture, seedQuestions } from "@/mocks/fixtures/scenarios";

export const scenarioList: ReadonlyArray<{ id: ScenarioId; label: string; description: string }> = [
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
];

/** Creates a session for the scenario and returns its id. */
export function startScenario(id: ScenarioId): string {
  const store = useSessions.getState();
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
