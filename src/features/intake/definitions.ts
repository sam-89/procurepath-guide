import type { FormType } from "@/api/types";

/**
 * SAMPLE guided-intake definitions. In a real integration the questions, hints
 * and form fields would be derived from the certified SOP for each service and
 * returned by the backend. All names and values here are placeholders.
 */

export interface Option {
  label: string;
  value: string;
}

export interface IntakeStep {
  id: string;
  /** Form field this answer fills. */
  field: string;
  /** Short label for the step indicator. */
  title: string;
  question: string;
  kind: "choice" | "text";
  options: Option[];
  /** Sample answers offered as one-click suggestions (text steps). */
  suggestions: string[];
  placeholder: string;
  checklistLabel: string;
  hint: { title: string; body: string } | null;
  upload: { label: string } | null;
}

export interface FieldDef {
  name: string;
  label: string;
  input: "text" | "textarea" | "date" | "choice";
  options: Option[];
  help: string | null;
  origin: "conversation" | "profile";
}

export interface FormDefinition {
  type: FormType;
  title: string;
  shortTitle: string;
  sopRef: string;
  steps: IntakeStep[];
  fields: FieldDef[];
  prefill: Record<string, string>;
}

const yesNo: Option[] = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
];

const requester: FieldDef = {
  name: "requester",
  label: "Requester",
  input: "text",
  options: [],
  help: "From your profile (sample)",
  origin: "profile",
};

const nspr: FormDefinition = {
  type: "nspr",
  title: "Non-Standard Payment Request",
  shortTitle: "NSPR request",
  sopRef: "SOP-NSPR-001 (sample)",
  prefill: { requester: "Demo Employee (sample)", costCenter: "CC-4100" },
  steps: [
    {
      id: "contract",
      field: "contractLinked",
      title: "Contract",
      question: "Is this payment tied to an existing contract?",
      kind: "choice",
      options: yesNo,
      suggestions: [],
      placeholder: "Type Yes or No",
      checklistLabel: "Contract status confirmed",
      hint: null,
      upload: null,
    },
    {
      id: "vendor",
      field: "vendorName",
      title: "Vendor",
      question: "Which vendor is being paid?",
      kind: "text",
      options: [],
      suggestions: ["Northwind Event Services (sample)"],
      placeholder: "Type the vendor name",
      checklistLabel: "Vendor identified",
      hint: {
        title: "Use the registered name",
        body: "Enter the vendor's legal name as it appears on their W-9, not a trading name.",
      },
      upload: null,
    },
    {
      id: "w9",
      field: "w9OnFile",
      title: "W-9",
      question: "Do you have the vendor's W-9?",
      kind: "choice",
      options: [
        { label: "Yes, I have it", value: "yes" },
        { label: "No, not yet", value: "no" },
      ],
      suggestions: [],
      placeholder: "Type Yes or No",
      checklistLabel: "W-9 status confirmed",
      hint: {
        title: "About the W-9",
        body: "MSC needs a signed W-9 dated within the last 12 months (sample rule). If you don't have one, you can still continue and MSC will request it from the vendor.",
      },
      upload: { label: "Vendor W-9 (PDF)" },
    },
    {
      id: "amount",
      field: "amount",
      title: "Amount",
      question: "What is the payment amount in USD?",
      kind: "text",
      options: [],
      suggestions: ["4,850.00"],
      placeholder: "Type the amount",
      checklistLabel: "Amount provided",
      hint: {
        title: "Invoice or quote",
        body: "Use the total on the vendor's invoice or quote, including tax.",
      },
      upload: null,
    },
    {
      id: "justification",
      field: "justification",
      title: "Justification",
      question: "Why can't this payment go through a standard purchase order?",
      kind: "text",
      options: [],
      suggestions: [
        "One-time venue deposit for a regional team event. The venue does not accept purchase orders (sample).",
      ],
      placeholder: "Type a short justification",
      checklistLabel: "Business justification provided",
      hint: {
        title: "What reviewers look for",
        body: "One or two sentences on what the payment is for and why a purchase order is not possible.",
      },
      upload: null,
    },
  ],
  fields: [
    requester,
    {
      name: "vendorName",
      label: "Vendor",
      input: "text",
      options: [],
      help: null,
      origin: "conversation",
    },
    {
      name: "contractLinked",
      label: "Tied to an existing contract",
      input: "choice",
      options: yesNo,
      help: null,
      origin: "conversation",
    },
    {
      name: "w9OnFile",
      label: "Vendor W-9 available",
      input: "choice",
      options: yesNo,
      help: null,
      origin: "conversation",
    },
    {
      name: "amount",
      label: "Amount (USD)",
      input: "text",
      options: [],
      help: "Numbers only, for example 4850.00",
      origin: "conversation",
    },
    {
      name: "costCenter",
      label: "Cost center",
      input: "text",
      options: [],
      help: "Format CC-0000. From your profile (sample)",
      origin: "profile",
    },
    {
      name: "justification",
      label: "Business justification",
      input: "textarea",
      options: [],
      help: null,
      origin: "conversation",
    },
  ],
};

const po: FormDefinition = {
  type: "po",
  title: "Purchase Order Request",
  shortTitle: "PO request",
  sopRef: "SOP-PO-001 (sample)",
  prefill: { requester: "Demo Employee (sample)", shipTo: "Main Office Receiving (sample)" },
  steps: [
    {
      id: "vendor",
      field: "vendorName",
      title: "Vendor",
      question: "Which approved vendor is this purchase order for?",
      kind: "text",
      options: [],
      suggestions: ["Contoso Office Furnishings (sample)"],
      placeholder: "Type the vendor name",
      checklistLabel: "Approved vendor identified",
      hint: {
        title: "Approved vendors only",
        body: "A purchase order can only be raised for a vendor that has completed onboarding.",
      },
      upload: null,
    },
    {
      id: "description",
      field: "description",
      title: "Items",
      question: "What are you buying?",
      kind: "text",
      options: [],
      suggestions: ["12 ergonomic desk chairs for the new team area"],
      placeholder: "Describe what you need",
      checklistLabel: "Goods or services described",
      hint: null,
      upload: null,
    },
    {
      id: "amount",
      field: "amount",
      title: "Amount",
      question: "What is the estimated total in USD?",
      kind: "text",
      options: [],
      suggestions: ["8,400.00"],
      placeholder: "Type the amount",
      checklistLabel: "Estimated total provided",
      hint: {
        title: "Vendor quote",
        body: "If you have a quote from the vendor, use its total and attach it so MSC can match it.",
      },
      upload: { label: "Vendor quote (PDF)" },
    },
    {
      id: "costCenter",
      field: "costCenter",
      title: "Cost center",
      question: "Which cost center should be charged?",
      kind: "text",
      options: [],
      suggestions: ["CC-4100"],
      placeholder: "Type the cost center",
      checklistLabel: "Cost center provided",
      hint: {
        title: "Finding your cost center",
        body: "Cost centers use the format CC-0000 (sample format). Your manager can confirm the right one.",
      },
      upload: null,
    },
    {
      id: "delivery",
      field: "deliveryDate",
      title: "Delivery",
      question: "When do you need delivery? Use the format YYYY-MM-DD.",
      kind: "text",
      options: [],
      suggestions: ["2027-01-29"],
      placeholder: "Type a date (YYYY-MM-DD)",
      checklistLabel: "Delivery date provided",
      hint: null,
      upload: null,
    },
  ],
  fields: [
    requester,
    {
      name: "vendorName",
      label: "Vendor",
      input: "text",
      options: [],
      help: null,
      origin: "conversation",
    },
    {
      name: "description",
      label: "Goods or services",
      input: "textarea",
      options: [],
      help: null,
      origin: "conversation",
    },
    {
      name: "amount",
      label: "Estimated total (USD)",
      input: "text",
      options: [],
      help: "Numbers only, for example 8400.00",
      origin: "conversation",
    },
    {
      name: "costCenter",
      label: "Cost center",
      input: "text",
      options: [],
      help: "Format CC-0000",
      origin: "conversation",
    },
    {
      name: "deliveryDate",
      label: "Delivery date",
      input: "date",
      options: [],
      help: null,
      origin: "conversation",
    },
    {
      name: "shipTo",
      label: "Ship to",
      input: "text",
      options: [],
      help: "From your profile (sample)",
      origin: "profile",
    },
  ],
};

export const formDefinitions: Record<FormType, FormDefinition> = { nspr, po };

/** Turns a conversational answer into the value stored in the form field. */
export function normalizeAnswer(step: IntakeStep, raw: string): string {
  const text = raw.trim();
  if (step.kind === "choice") {
    const lower = text.toLowerCase();
    const option = step.options.find(
      (candidate) => candidate.value === lower || candidate.label.toLowerCase() === lower,
    );
    if (option) return option.value;
    if (/^y(es)?\b/.test(lower)) return "yes";
    if (/^no?\b/.test(lower)) return "no";
    return text;
  }
  if (step.field === "amount") {
    const cleaned = text.replace(/usd|\$|,|\s/gi, "");
    if (/^\d+(\.\d{1,2})?$/.test(cleaned)) return Number(cleaned).toFixed(2);
  }
  return text;
}

export function displayValue(field: FieldDef, value: string): string {
  if (field.input === "choice") {
    return field.options.find((option) => option.value === value)?.label ?? value;
  }
  return value;
}

/** Empty value for every field, then profile prefill, then conversation answers. */
export function assembleValues(
  definition: FormDefinition,
  answers: Record<string, string>,
): Record<string, string> {
  const values: Record<string, string> = {};
  for (const field of definition.fields) values[field.name] = "";
  return { ...values, ...definition.prefill, ...answers };
}
