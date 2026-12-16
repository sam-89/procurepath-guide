import { z } from "zod";
import type { FormType } from "@/api/types";

const required = (label: string) => z.string().trim().min(1, `${label} is required`);

const amount = required("Amount").refine(
  (value) => /^\d+(\.\d{1,2})?$/.test(value) && Number(value) > 0,
  "Enter a number, for example 4850.00",
);

const costCenter = required("Cost center").regex(/^CC-\d{4}$/, "Use the format CC-0000");

const yesNo = (label: string) =>
  required(label).refine((value) => value === "yes" || value === "no", "Choose Yes or No");

const isoDate = required("Delivery date").refine(
  (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)),
  "Choose a valid date",
);

export const nsprSchema = z.object({
  requester: required("Requester"),
  vendorName: required("Vendor").min(2, "Enter the vendor's name"),
  contractLinked: yesNo("Contract status"),
  w9OnFile: yesNo("W-9 status"),
  amount,
  costCenter,
  justification: required("Business justification").min(
    20,
    "Add a little more detail (at least 20 characters)",
  ),
});

export const poSchema = z.object({
  requester: required("Requester"),
  vendorName: required("Vendor").min(2, "Enter the vendor's name"),
  description: required("Description").min(5, "Describe what you are buying"),
  amount,
  costCenter,
  deliveryDate: isoDate,
  shipTo: required("Ship to"),
});

export const formSchemas = { nspr: nsprSchema, po: poSchema } as const;

export type FieldState = "confirmed" | "missing" | "invalid";

export interface FieldCheck {
  state: FieldState;
  message: string | null;
}

/** Field-level validation used by the review panel and its summary counts. */
export function checkFields(
  formType: FormType,
  values: Record<string, string>,
): Record<string, FieldCheck> {
  const result = formSchemas[formType].safeParse(values);
  const checks: Record<string, FieldCheck> = {};
  for (const name of Object.keys(formSchemas[formType].shape)) {
    checks[name] = { state: "confirmed", message: null };
  }
  if (!result.success) {
    for (const issue of result.error.issues) {
      const name = String(issue.path[0] ?? "");
      if (!name || checks[name]?.state !== "confirmed") continue;
      const empty = (values[name] ?? "").trim() === "";
      checks[name] = { state: empty ? "missing" : "invalid", message: issue.message };
    }
  }
  return checks;
}

export function countIssues(checks: Record<string, FieldCheck>): number {
  return Object.values(checks).filter((check) => check.state !== "confirmed").length;
}
