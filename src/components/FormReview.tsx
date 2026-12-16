import { zodResolver } from "@hookform/resolvers/zod";
import {
  CircleAlert,
  CircleCheck,
  LoaderCircle,
  RotateCw,
  Send,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useForm, type Resolver, type UseFormRegisterReturn } from "react-hook-form";
import type { Ticket } from "@/api/types";
import { Button } from "@/components/ui/button";
import { displayValue, type FieldDef, type FormDefinition } from "@/features/intake/definitions";
import {
  checkFields,
  countIssues,
  formSchemas,
  type FieldCheck,
} from "@/features/form-review/schema";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { pillBase, toneClasses } from "./tone";

export type ReviewPhase = "review" | "submitting" | "failed" | "submitted";

type Values = Record<string, string>;

interface FormReviewProps {
  definition: FormDefinition;
  values: Values;
  phase: ReviewPhase;
  errorMessage: string | null;
  ticket: Ticket | null;
  savedLabel: string | null;
  onValuesChange: (values: Values) => void;
  onFieldBlur: () => void;
  onSubmit: (values: Values) => void;
}

export const NO_APPROVAL_NOTE = "The assistant does not approve requests or release payments.";

const inputClass =
  "block w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-70 aria-invalid:border-danger";

function FieldStatus({ check }: { check: FieldCheck }) {
  if (check.state === "confirmed") {
    return (
      <span className={cn(pillBase, toneClasses.success)}>
        <CircleCheck aria-hidden="true" />
        Confirmed
      </span>
    );
  }
  if (check.state === "missing") {
    return (
      <span className={cn(pillBase, toneClasses.warning)}>
        <CircleAlert aria-hidden="true" />
        Missing
      </span>
    );
  }
  return (
    <span className={cn(pillBase, toneClasses.danger)}>
      <TriangleAlert aria-hidden="true" />
      Invalid
    </span>
  );
}

export function FormReview({
  definition,
  values,
  phase,
  errorMessage,
  ticket,
  savedLabel,
  onValuesChange,
  onFieldBlur,
  onSubmit,
}: FormReviewProps) {
  const id = useId();
  const [acknowledged, setAcknowledged] = useState(false);
  const form = useForm<Values>({
    defaultValues: values,
    mode: "onChange",
    resolver: zodResolver(formSchemas[definition.type]) as unknown as Resolver<Values>,
  });
  const { register, handleSubmit, watch, getValues } = form;

  useEffect(() => {
    const subscription = watch(() => onValuesChange({ ...getValues() }));
    return () => subscription.unsubscribe();
  }, [watch, getValues, onValuesChange]);

  if (phase === "submitted" && ticket) {
    return <Submitted definition={definition} values={values} ticket={ticket} />;
  }

  const checks = checkFields(definition.type, values);
  const issues = countIssues(checks);
  const total = definition.fields.length;
  const busy = phase === "submitting";
  const canSubmit = issues === 0 && acknowledged && !busy;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        // The resolver re-validates; an invalid form never reaches onSubmit.
        void handleSubmit((data) => {
          if (canSubmit) onSubmit(data);
        })(event);
      }}
      className="flex flex-col gap-6"
      aria-labelledby={`${id}-title`}
    >
      <header>
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {definition.title}
        </p>
        <h3 id={`${id}-title`} className="mt-1 text-base font-semibold">
          Review and confirm
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Nothing is submitted until you confirm. Fields were filled from this conversation and your
          profile (sample). Edit anything that is wrong.
        </p>
        <p
          role="status"
          className={cn(
            "mt-3 flex items-center gap-2 text-[13px] font-medium tabular-nums",
            issues === 0 ? "text-success" : "text-warning",
          )}
        >
          {issues === 0 ? (
            <CircleCheck aria-hidden="true" className="size-4" />
          ) : (
            <CircleAlert aria-hidden="true" className="size-4" />
          )}
          {issues === 0
            ? `All ${total} fields confirmed`
            : `${total - issues} of ${total} fields confirmed, ${issues} ${issues === 1 ? "needs" : "need"} attention`}
        </p>
      </header>

      <fieldset disabled={busy} className="flex min-w-0 flex-col gap-5">
        <legend className="sr-only">{definition.title} fields</legend>
        {definition.fields.map((field) => (
          <FieldRow
            key={field.name}
            id={`${id}-${field.name}`}
            field={field}
            check={checks[field.name] ?? { state: "confirmed", message: null }}
            inputProps={register(field.name, { onBlur: onFieldBlur })}
          />
        ))}
      </fieldset>

      <div className="flex flex-col gap-4 border-t pt-5">
        {phase === "failed" ? (
          <div
            role="alert"
            className={cn(
              "flex items-start gap-3 rounded-md border p-3 text-sm",
              toneClasses.danger,
            )}
          >
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <div className="text-foreground">
              <p className="font-semibold">Submission didn't go through</p>
              <p className="mt-1">
                {errorMessage ?? "The request could not be sent."} Your draft is saved. Trying again
                uses the same request ID, so it cannot create a duplicate ticket.
              </p>
            </div>
          </div>
        ) : null}

        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={acknowledged}
            disabled={busy}
            onChange={(event) => setAcknowledged(event.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-primary"
          />
          <span>I have reviewed these details and they are correct.</span>
        </label>

        <Button type="submit" disabled={!canSubmit} className="w-full">
          {busy ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : phase === "failed" ? (
            <RotateCw aria-hidden="true" />
          ) : (
            <Send aria-hidden="true" />
          )}
          {busy
            ? "Submitting..."
            : phase === "failed"
              ? "Retry submission"
              : "Confirm and submit for MSC review"}
        </Button>

        <p className="text-xs text-muted-foreground" aria-live="polite">
          {issues > 0
            ? "Fix the fields that need attention to continue."
            : !acknowledged
              ? "Tick the box above to enable submission."
              : (savedLabel ?? "Ready to submit.")}
        </p>
        <p className="text-xs text-muted-foreground">{NO_APPROVAL_NOTE}</p>
      </div>
    </form>
  );
}

interface FieldRowProps {
  id: string;
  field: FieldDef;
  check: FieldCheck;
  inputProps: UseFormRegisterReturn;
}

function FieldRow({ id, field, check, inputProps }: FieldRowProps) {
  const invalid = check.state !== "confirmed";
  const shared = {
    id,
    "aria-invalid": invalid,
    "aria-describedby": `${id}-note`,
    className: inputClass,
    ...inputProps,
  };
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label htmlFor={id} className="min-w-0 text-[13px] font-medium">
          {field.label}
        </label>
        <FieldStatus check={check} />
      </div>
      {field.input === "textarea" ? (
        <textarea rows={3} {...shared} className={cn(inputClass, "resize-y leading-relaxed")} />
      ) : field.input === "choice" ? (
        <select {...shared}>
          <option value="">Select...</option>
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={field.input === "date" ? "date" : "text"}
          autoComplete="off"
          {...shared}
          className={cn(inputClass, "tabular-nums")}
        />
      )}
      <p
        id={`${id}-note`}
        className={cn("mt-1.5 text-xs", invalid ? "text-danger" : "text-muted-foreground")}
      >
        {invalid
          ? check.message
          : (field.help ??
            (field.origin === "conversation"
              ? "From this conversation"
              : "From your profile (sample)"))}
      </p>
    </div>
  );
}

function Submitted({
  definition,
  values,
  ticket,
}: {
  definition: FormDefinition;
  values: Values;
  ticket: Ticket;
}) {
  return (
    <div className="flex flex-col gap-6">
      <section
        role="status"
        className={cn("rounded-md border p-4", toneClasses.success)}
        aria-label="Submission result"
      >
        <p className="flex items-center gap-2 text-sm font-semibold">
          <CircleCheck aria-hidden="true" className="size-4" />
          Request submitted
        </p>
        <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground tabular-nums">
          {ticket.ticketRef}
        </p>
        <p className="mt-1 text-sm text-foreground">
          {ticket.statusLabel}. Created in {ticket.system} on{" "}
          <span className="tabular-nums">{formatDate(ticket.createdAt)}</span>.
        </p>
      </section>

      <section aria-labelledby="submitted-summary">
        <h3 id="submitted-summary" className="text-sm font-semibold">
          {definition.title}: what was submitted
        </h3>
        <dl className="mt-3 divide-y border-y text-sm">
          {definition.fields.map((field) => (
            <div key={field.name} className="grid grid-cols-[40%_minmax(0,1fr)] gap-3 py-2.5">
              <dt className="text-muted-foreground">{field.label}</dt>
              <dd className="font-medium break-words tabular-nums">
                {displayValue(field, values[field.name] ?? "")}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="text-xs text-muted-foreground">MSC reviews every request. {NO_APPROVAL_NOTE}</p>
    </div>
  );
}
