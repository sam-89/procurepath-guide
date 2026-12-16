import { useMutation } from "@tanstack/react-query";
import { useCallback } from "react";
import { api, ApiError } from "@/api";
import { FormReview, type ReviewPhase } from "@/components/FormReview";
import { formDefinitions } from "@/features/intake/definitions";
import { useSessions } from "@/features/sessions/store";
import type { Session } from "@/features/sessions/types";
import { useUi } from "@/features/sessions/ui-store";

/** Connects the review form to the draft in the session store and to the API. */
export function FormReviewPanel({ session }: { session: Session }) {
  const draft = session.draft;
  const updateDraftValues = useSessions((state) => state.updateDraftValues);
  const markSubmitted = useSessions((state) => state.markSubmitted);
  const markSubmitFailed = useSessions((state) => state.markSubmitFailed);
  const announce = useUi((state) => state.announce);
  const sessionId = session.id;

  const submit = useMutation({
    mutationFn: (values: Record<string, string>) => {
      const current = useSessions.getState().sessions[sessionId]?.draft;
      if (!current) throw new Error("No draft to submit.");
      return api.submitTicket({
        // The key belongs to the draft, so every retry reuses it.
        idempotencyKey: current.idempotencyKey,
        sessionId,
        formType: current.formType,
        values,
        ...(session.scenario === "submission-failure"
          ? { demoScenario: "submission-failure" as const }
          : {}),
      });
    },
    onSuccess: (ticket) => {
      markSubmitted(sessionId, ticket);
      announce(`Request submitted. Ticket ${ticket.ticketRef}. ${ticket.statusLabel}.`);
    },
    onError: (error) => {
      const message =
        error instanceof ApiError && error.code === "offline"
          ? "You appear to be offline."
          : error instanceof Error
            ? error.message
            : "The request could not be sent.";
      markSubmitFailed(sessionId, message);
    },
  });

  const save = useMutation({
    mutationFn: () => {
      const current = useSessions.getState().sessions[sessionId]?.draft;
      if (!current) throw new Error("No draft to save.");
      return api.saveDraft({ sessionId, formType: current.formType, values: current.values });
    },
  });

  const onValuesChange = useCallback(
    (values: Record<string, string>) => updateDraftValues(sessionId, values),
    [sessionId, updateDraftValues],
  );

  if (!draft) return null;

  const phase: ReviewPhase = draft.ticket
    ? "submitted"
    : submit.isPending
      ? "submitting"
      : draft.submission === "failed"
        ? "failed"
        : "review";

  const savedLabel = save.isPending
    ? "Saving draft..."
    : save.isError
      ? "Draft kept in this browser. It could not be saved to the server."
      : save.data
        ? `Draft saved at ${new Date(save.data.savedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.`
        : null;

  return (
    <FormReview
      key={sessionId}
      definition={formDefinitions[draft.formType]}
      values={draft.values}
      phase={phase}
      errorMessage={draft.lastError}
      ticket={draft.ticket}
      savedLabel={savedLabel}
      onValuesChange={onValuesChange}
      onFieldBlur={() => save.mutate()}
      onSubmit={(values) => {
        if (!submit.isPending) submit.mutate(values);
      }}
    />
  );
}
